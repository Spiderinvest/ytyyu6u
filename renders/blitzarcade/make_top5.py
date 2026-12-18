#!/usr/bin/env python3
"""Blitz Arcade Ad Shorts 05-09 from ACEwb's top-5 script pack (20 s / 15 s / 25 s scripts, extended
with the standing reveal card):
  clock    THE LAST CUSTOMER  Ad 21 "The Clock Never Moves"
  brain    WRONG DIMENSION    Ad 11 "This Game Broke My Brain"
  guest    THE VACANCY        Ad 01 "The Guest You Shouldn't Admit"
  inspect  THE VACANCY        Ad 08 "The 5-Second Inspection"
  store    THE LAST CUSTOMER  Ad 29 "One Store. Six Nights."
  trailer  BLITZ STUDIOS      Ad 30 "Blitz Studios Story Trailer" (all three games)
  fired    THE VACANCY        Ad 02 "I Got Fired on My First Night"
  mirror   THE VACANCY        Ad 03 "Don't Trust the Mirror"
  door     WRONG DIMENSION    Ad 12 "The Door Is Right There"
  judge    THE VACANCY        Ad 04 "Your Job Is to Judge People"
  ceiling  WRONG DIMENSION    Ad 13 "The Floor Is the Ceiling"
  worst    THE VACANCY        Ad 05 "The Worst Motel Ever"
  think    WRONG DIMENSION    Ad 14 "Stop Thinking Normally"

Usage:
  python3 make_top5.py clock stills 0.4 2.2 ...   -> renders/blitzarcade/stills/clock_XX.png
  python3 make_top5.py clock render               -> renders/blitzarcade/clock-never-moves-ad-short.mp4
  python3 make_top5.py brain render | guest render | inspect render | store render
"""
import json
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shorts_lib import *  # noqa
import make_customer as C
import make_dimension as D
import make_vacancy as V

ROOT = os.path.dirname(os.path.abspath(__file__))
STILLS_DIR = os.path.join(ROOT, 'stills')

INK = (27, 20, 12)
CREAM = (247, 240, 224)
YELLOW = (255, 211, 61)
RED = (200, 34, 30)
TEAL = (24, 122, 112)
ORANGE = (229, 91, 43)
MINT = (111, 240, 196)

GAME_FRAMES = {
    'customer': (os.path.join(ROOT, 'capture-customer', 'frames'), 3153),
    'vacancy': (os.path.join(ROOT, 'capture-vacancy', 'frames'), 1957),
    'dimension': (os.path.join(ROOT, 'capture-dimension', 'frames'), 2038),
}


def _clip(game, src, crop, **kw):
    gdir, gmax = GAME_FRAMES[game]
    d = dict(game=game, src=src, crop=crop, gdir=gdir, gmax=gmax)
    d.update(kw)
    return d


def make_bg_studio():
    rng = np.random.default_rng(51)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (18, 18, 26)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W * 0.5) / (W * 0.75)) ** 2 + ((yy - H * 0.36) / (H * 0.55)) ** 2)
    spot = np.clip(1.5 - 0.95 * d ** 2, 0.25, 1.5)
    base[..., 0] *= spot * 1.04
    base[..., 1] *= spot * 0.98
    base[..., 2] *= spot * 0.9
    base += rng.normal(0, 3.5, (H, W, 1))
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


def make_bg_studio_reveal():
    rng = np.random.default_rng(53)
    base = np.zeros((H, W, 3), np.float32)
    base[:] = (22, 20, 28)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W * 0.5) / (W * 0.8)) ** 2 + ((yy - H * 0.45) / (H * 0.7)) ** 2)
    spot = np.clip(1.25 - 0.55 * d ** 2, 0.45, 1.25)
    base[..., 0] *= spot * 1.05
    base[..., 1] *= spot * 0.98
    base[..., 2] *= spot * 0.96
    base += rng.normal(0, 3.0, (H, W, 1))
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGB').convert('RGBA')


# ------------------------------------------------------------------ ad configs
ADS = {
    'clock': dict(
        game='THE LAST CUSTOMER', style='clock',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'clock'),
        out=os.path.join(ROOT, 'clock-never-moves-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        hdr_sub='TOP 5 · 01', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='clock',
        verse="“But do not forget this one thing, dear friends:\nWith the Lord a day is like a thousand years,\nand a thousand years are like a day.”",
        verse_size=40, verse_ls=56, verse_ref='2 PETER 3:8',
        compact="ONE CLOCK  ·  SIX NIGHTS  ·  HE IS PATIENT",
        r1a="SIX NIGHTS. ONE CLOCK STUCK AT 3:17.", r1b="GOD IS NOT STUCK. HE IS PATIENT.", r1c="SOUND FAMILIAR?",
        gospel=["God does not count time like we do.", "He is patient, not slow.", "Jesus gave his life on the cross",
                "and rose again, so nobody", "has to wait alone."],
        gospel_hl=(0, 2, 4),
        question="WHAT ARE YOU WAITING FOR GOD TO DO?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='k01', head="THE CLOCK IN THIS STORE NEVER MOVES.", hl=(1,), head_size=76,
                 card=("THE CLOCK", "3:17 AM · IT HAS SAID 3:17 ALL WEEK", "THE CLOCK NEVER MOVES", RED),
                 stamp=("3:17", RED, 1.35), punch="STUCK AT 3:17.",
                 strip=("NIGHT 1 · 3:17 AM", "CLOCK: STUCK"),
                 clips=[dict(src=(44, 70), crop=(960, 480, 1640)), dict(src=(48, 70), crop=(985, 300, 860))]),
            dict(vo='k02', head="I'VE WORKED HERE FOR SIX NIGHTS.", hl=(1,), head_size=80,
                 card=("WEEK ONE", "SIX NIGHTS BEHIND THE COUNTER", "SAME CLOCK. SAME TIME.", INK),
                 stamp=("SIX NIGHTS", TEAL, 1.55), punch="SIX NIGHTS ON THIS REGISTER.",
                 strip=("NIGHTS 1–6", "STILL 3:17"),
                 clips=[dict(src=(132, 160), crop=(960, 480, 1740)), dict(src=(362, 376), crop=(960, 540, 1680)),
                        dict(src=(506, 524), crop=(960, 540, 1680))]),
            dict(vo='k03', head="AND EVERY NIGHT, SOMETHING GETS STRANGER.", hl=(1,), head_size=68,
                 card=("THE NIGHTS", "MARLA · THE RADIO · THE GLASS", "IT KEEPS GETTING STRANGER", RED),
                 stamp=("STRANGER.", RED, 2.15), punch="EVERY NIGHT. WEIRDER.",
                 strip=("THE NIGHTS", "GETTING STRANGE"),
                 clips=[dict(src=(585, 602), crop=(740, 630, 1560)), dict(src=(641, 655), crop=(640, 690, 1560)),
                        dict(src=(2072, 2096), crop=(1200, 440, 1700)), dict(src=(2730, 2746), crop=(760, 470, 1500))]),
            dict(vo='k04', head="BUT TONIGHT... SOMEONE'S WAITING OUTSIDE.", hl=(1,), head_size=68,
                 card=("NIGHT SIX · 3:17", "JUNE IS AT THE GLASS", "SHE IS NOT KNOCKING", RED),
                 stamp=("OUTSIDE.", RED, 2.05), punch="SOMEONE IS WAITING OUTSIDE.",
                 strip=("NIGHT SIX · 3:17", "SOMEONE OUTSIDE"),
                 clips=[dict(src=(2748, 2768), crop=(1120, 470, 1500)), dict(src=(2776, 2794), crop=(700, 640, 1560)),
                        dict(src=(2752, 2768), crop=(780, 500, 1560))]),
            dict(vo='k05', min_dur=4.4, head="THE LAST CUSTOMER. WHO'S COMING IN?", hl=(1,), head_size=78,
                 card=("THE LAST CUSTOMER", "SIX NIGHTS · ONE DOOR", "WHO'S COMING IN?", INK),
                 stamp=("WHO?", TEAL, 1.55), punch="I OPEN THE DOOR.",
                 strip=("THE LAST CUSTOMER", "WHO'S COMING IN?"),
                 clips=[dict(src=(2934, 2952), crop=(700, 640, 1560)), dict(src=(2998, 3012), crop=(760, 560, 1620)),
                        dict(src=(3086, 3114), crop=(960, 520, 1340))]),
        ],
        beat_sfx=[(3, 'heartbeat', 0.3, 0.36), (4, 'bell', 1.7, 0.2), (2, 'heartbeat', 2.2, 0.3)],
    ),
    'brain': dict(
        game='WRONG DIMENSION', style='brain',
        frames_dir=os.path.join(ROOT, 'capture-dimension', 'frames'), max_frame=2038,
        audio_dir=os.path.join(ROOT, 'audio', 'brain'),
        out=os.path.join(ROOT, 'broke-my-brain-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        hdr_sub='TOP 5 · 02', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='eye',
        verse="“For my thoughts are not your thoughts,\nneither are your ways my ways,” declares the Lord.\n“As the heavens are higher than the earth,\nso are my ways higher than your ways\nand my thoughts than your thoughts.”",
        verse_size=34, verse_ls=48, verse_ref='ISAIAH 55:8-9',
        compact="TWO INCHES  ·  ONE NEW ROOM  ·  HIS VIEW",
        r1a="TWO INCHES. A WHOLE NEW ROOM.", r1b="GOD'S VIEW IS HIGHER THAN MINE.", r1c="WHOSE VIEW IS BIGGER?",
        gospel=["I see two inches.", "Jesus sees the whole room.", "He gave his life on the cross",
                "and rose again, so I can trust", "a view higher than mine."],
        gospel_hl=(0, 2, 4),
        question="WHAT ARE YOU TRYING TO SEE FROM TWO INCHES AWAY?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='b01', head="THIS GAME ACTUALLY BROKE MY BRAIN.", hl=(1,), head_size=80,
                 card=("ROOM 01", "A GAP · AN EYE MARK · A PAINTED SEAM", "NOTHING MAKES SENSE", ORANGE),
                 stamp=("BROKEN.", ORANGE, 1.30), punch="MY BRAIN: GONE.",
                 strip=("WRONG DIMENSION", "BRAIN: BROKEN"),
                 clips=[dict(src=(4, 20), crop=(960, 540, 1500)), dict(src=(24, 40), crop=(960, 540, 1640))]),
            dict(vo='b02', head="I THOUGHT I UNDERSTOOD HOW THIS ROOM WORKED.", hl=(1,), head_size=62,
                 card=("ROOM 01 · THE GAP", "STAND ON THE EYE · LOOK AT THE SEAM", "A BRIDGE APPEARS", MINT),
                 stamp=("A BRIDGE.", MINT, 2.0), punch="LOOK AT THE WALL. A BRIDGE SHOWS UP.",
                 strip=("ROOM 01 / 15", "THE GAP"),
                 clips=[dict(src=(38, 62), crop=(960, 560, 1600)), dict(src=(62, 128), crop=(960, 540, 1500))]),
            dict(vo='b03', head="THEN I MOVED TWO INCHES...", hl=(1,), head_size=84,
                 card=("ROOM 13 · AROUND THE ROOM", "THE WALL IS THE FLOOR", "STOP. LOOK AGAIN.", ORANGE),
                 stamp=("2 IN.", ORANGE, 1.80), punch="TWO INCHES. THAT'S ALL.",
                 strip=("ROOM 13 / 15", "TWO INCHES"),
                 clips=[dict(src=(1478, 1520), crop=(960, 540, 1600)), dict(src=(1592, 1630), crop=(960, 480, 1820)),
                        dict(src=(1736, 1766), crop=(960, 540, 1500))]),
            dict(vo='b04', head="AND THE ENTIRE ROOM CHANGED.", hl=(0,), head_size=80,
                 card=("ROOM 14 · UPSIDE-DOWN DOOR", "THE CEILING IS A FLOOR", "THE WHOLE ROOM FLIPS", MINT),
                 stamp=("FLIPPED.", MINT, 1.55), punch="THE ENTIRE ROOM CHANGED.",
                 strip=("ROOM 14 / 15", "WHOLE ROOM FLIPPED"),
                 clips=[dict(src=(1770, 1816), crop=(960, 540, 1500)), dict(src=(1864, 1902), crop=(960, 540, 1500))]),
            dict(vo='b05', min_dur=4.4, head="WRONG DIMENSION. MY BRAIN NEEDS A REFUND.", hl=(1,), head_size=70,
                 card=("ROOM 15 · WRONG DIMENSION", "WALKING ON THE WALL", "15 / 15. OUT.", INK),
                 stamp=("15 / 15", TEAL, 1.75), punch="MY BRAIN NEEDS A REFUND.",
                 strip=("ROOMS DONE", "15 / 15"),
                 clips=[dict(src=(1902, 1966), crop=(960, 540, 1500)), dict(src=(1968, 2030), crop=(960, 560, 1250))]),
        ],
        beat_sfx=[(2, 'whoosh', 1.15, 0.32), (3, 'whoosh', 0.65, 0.32), (4, 'fanfare', 1.75, 0.30),
                  (4, 'chime', 0.95, 0.17)],
    ),
    'guest': dict(
        game='THE VACANCY', style='guest',
        frames_dir=os.path.join(ROOT, 'capture-vacancy', 'frames'), max_frame=1957,
        audio_dir=os.path.join(ROOT, 'audio', 'guest'),
        out=os.path.join(ROOT, 'guest-shouldnt-admit-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        hdr_sub='TOP 5 · 03', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='door',
        verse="“The Lord does not look at the things people look at.\nPeople look at the outward appearance,\nbut the Lord looks at the heart.”",
        verse_size=34, verse_ls=50, verse_ref='1 SAMUEL 16:7',
        compact="OUTSIDE  ·  INSIDE  ·  THE HEART",
        r1a="I CHECKED THE BOOK. I CHECKED THE GLASS.", r1b="GOD DOES NOT CHECK A LIST. HE LOOKS AT THE HEART.", r1c="WHAT DO YOU SEE FIRST?",
        gospel=["People look at the outside.", "God looks at the heart.", "Jesus took our place on the cross",
                "and rose again, so nobody", "is turned away for good."],
        gospel_hl=(0, 2, 4),
        question="WHO HAVE YOU JUDGED TOO FAST?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='g01', head="WOULD YOU LET THIS GUY STAY AT YOUR MOTEL?", hl=(1,), head_size=68,
                 card=("GUEST 12", "THE NIGHT DESK · 6:20 AM", "WOULD YOU LET HIM IN?", RED),
                 stamp=("HIM?", RED, 1.65), punch="WOULD YOU LET HIM IN?",
                 strip=("THE VACANCY · 6:20 AM", "GUEST 12 / 12"),
                 clips=[dict(src=(1898, 1912), crop=(600, 340, 1080)), dict(src=(1912, 1926), crop=(660, 350, 920))]),
            dict(vo='g02', head="HE SAYS HE'S JUST HERE FOR ONE NIGHT.", hl=(1,), head_size=72,
                 card=("THEO BRANT", "SAYS HE NEEDS A ROOM", "JUST ONE NIGHT?", INK),
                 stamp=("ONE NIGHT?", RED, 1.65), punch="ONE NIGHT. THAT'S ALL HE SAID.",
                 strip=("GUEST", "THEO BRANT"),
                 clips=[dict(src=(1899, 1911), crop=(560, 330, 1080)), dict(src=(1911, 1934), crop=(640, 360, 900))]),
            dict(vo='g03', head="BUT SOMETHING ABOUT HIM DOESN'T ADD UP.", hl=(1,), head_size=70,
                 card=("THE BOOK", "HIS NAME IS NOT IN IT", "NO REFLECTION IN THE GLASS", RED),
                 stamp=("NO REFLECTION.", RED, 2.15), punch="NOT IN THE BOOK. NO REFLECTION.",
                 strip=("THE BOOK", "NOT IN IT"),
                 clips=[dict(src=(8, 44), crop=(640, 400, 700)), dict(src=(1899, 1913), crop=(580, 340, 1080)),
                        dict(src=(1913, 1924), dur=0.5, crop=(660, 360, 900))]),
            dict(vo='g04', head="AND IF YOU MAKE THE WRONG CHOICE...", hl=(1,), head_size=76,
                 card=("THE CHOICE", "STAY, OR LIFT THE PHONE", "ONE WRONG DECISION", INK),
                 stamp=("WRONG?", RED, 1.95), punch="ONE WRONG CHOICE.",
                 strip=("ONE NIGHT · TWELVE GUESTS", "CHOOSE CAREFULLY"),
                 clips=[dict(src=(1918, 1928), dur=0.95, crop=(660, 360, 900)), dict(src=(1898, 1911), crop=(560, 340, 1100))]),
            dict(vo='g05', min_dur=4.4, head="THE VACANCY. WOULD YOU LET HIM IN?", hl=(1,), head_size=78,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT", "WOULD YOU LET HIM IN?", TEAL),
                 stamp=("YOUR SHIFT.", TEAL, 1.55), punch="WOULD YOU LET HIM IN?",
                 strip=("THE VACANCY", "YOUR SHIFT STARTS NOW"),
                 clips=[dict(src=(1944, 1957), crop=(640, 360, 880)), dict(src=(1900, 1911), crop=(580, 340, 1080))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.35, 0.34), (3, 'heartbeat', 0.55, 0.38), (4, 'bell', 1.65, 0.2)],
    ),
    'inspect': dict(
        game='THE VACANCY', style='inspect',
        frames_dir=os.path.join(ROOT, 'capture-vacancy', 'frames'), max_frame=1957,
        audio_dir=os.path.join(ROOT, 'audio', 'inspect'),
        out=os.path.join(ROOT, '5-second-inspection-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        hdr_sub='TOP 5 · 04', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='magnifier',
        countdown=dict(beat=1, count=5, x=884, y=452),
        verse="“If any of you lacks wisdom,\nyou should ask God, who gives generously\nto all without finding fault,\nand it will be given to you.”",
        verse_size=40, verse_ls=54, verse_ref='JAMES 1:5',
        compact="FIVE SECONDS  ·  ONE GUEST  ·  ASK GOD",
        r1a="FIVE SECONDS. FACE, CLOTHES, CLUES.", r1b="MY INSTINCTS CAN MISS. GOD'S WISDOM DOES NOT.", r1c="WHAT DO YOU TRUST FIRST?",
        gospel=["Five seconds is not enough.", "God sees what I miss.", "He gives wisdom to everyone who asks.",
                "Jesus gave his life on the cross", "and rose again, so I can walk with him."],
        gospel_hl=(0, 2, 4),
        question="WHERE DO YOU NEED GOD'S WISDOM?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='i01', min_dur=2.8, head="YOU HAVE FIVE SECONDS TO INSPECT THIS GUEST.", hl=(2,), head_size=62,
                 card=("GUEST 12", "THEO BRANT · THE NIGHT DESK · 6:20 AM", "INSPECT HIM.", RED),
                 stamp=("5 SEC.", RED, 1.25), punch="FIVE SECONDS. GO.",
                 strip=("THE VACANCY · GUEST 12", "INSPECT HIM"),
                 clips=[dict(src=(1898, 1908), crop=(600, 340, 1120), crop2=(592, 332, 980))]),
            dict(vo='i02', min_dur=5.0, head="LOOK CLOSELY. SOMETHING IS WRONG.", hl=(4,), head_size=72,
                 card=("THE INSPECTION", "FACE · COAT · HANDS · THE GLASS", "SOMETHING IS WRONG", RED),
                 stamp=("WRONG.", RED, 2.55), punch="LOOK CLOSELY.",
                 strip=("INSPECTING GUEST 12", "5 · 4 · 3 · 2 · 1"),
                 clips=[dict(src=(1900, 1906), crop=(610, 320, 640), crop2=(605, 318, 470)),
                        dict(src=(1904, 1910), crop=(610, 400, 680), crop2=(606, 396, 520)),
                        dict(src=(10, 38), crop=(640, 400, 700), crop2=(630, 410, 520)),
                        dict(src=(1899, 1909), crop=(700, 360, 1100), crop2=(760, 380, 900)),
                        dict(src=(1912, 1924), crop=(660, 350, 920))]),
            dict(vo='i03', min_dur=3.45, head="WOULD YOU LET THEM STAY?", hl=(3,), head_size=80,
                 card=("FREEZE FRAME", "NOT IN THE BOOK · NO REFLECTION", "WOULD YOU LET THEM STAY?", INK),
                 stamp=("PAUSED.", RED, 0.95), punch="WOULD YOU LET THEM STAY?",
                 strip=("FREEZE FRAME", "YOUR CALL"),
                 clips=[dict(src=(1902, 1902), crop=(600, 340, 1000))]),
            dict(vo='i04', min_dur=4.4, head="THE VACANCY. TEST YOUR INSTINCTS.", hl=(2, 3, 4), head_size=74,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT · ONE ROOM", "TEST YOUR INSTINCTS", TEAL),
                 stamp=("YOUR CALL.", TEAL, 1.55), punch="TEST YOUR INSTINCTS.",
                 strip=("THE VACANCY", "TEST YOUR INSTINCTS"),
                 clips=[dict(src=(1906, 1912), crop=(600, 340, 1000)), dict(src=(1944, 1957), crop=(640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (2, 'heartbeat', 0.4, 0.36), (3, 'bell', 1.6, 0.18)],
    ),
    'store': dict(
        game='THE LAST CUSTOMER', style='store',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'store'),
        out=os.path.join(ROOT, 'one-store-six-nights-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        hdr_sub='TOP 5 · 05', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='checklist',
        verse="“Whoever can be trusted with very little\ncan also be trusted with much,\nand whoever is dishonest with very little\nwill also be dishonest with much.”",
        verse_size=38, verse_ls=52, verse_ref='LUKE 16:10',
        compact="ONE STORE  ·  SIX NIGHTS  ·  LITTLE CHOICES",
        r1a="ONE STORE. SIX NIGHTS. A HUNDRED LITTLE DECISIONS.", r1b="GOD SEES EVERY ONE. BE FAITHFUL IN THE LITTLE.", r1c="WHAT STORY ARE YOU WRITING?",
        gospel=["A hundred little choices a day.", "God sees every one of them.", "Jesus was faithful in all things.",
                "He gave his life on the cross", "and rose again, so my story ends with him."],
        gospel_hl=(0, 2, 4),
        question="WHICH LITTLE CHOICE ARE YOU MAKING TODAY?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='s01', min_dur=3.6, head="ONE STORE.", hl=(0, 1), head_size=104,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "ONE STORE.", TEAL),
                 stamp=("OPEN.", TEAL, 1.35), punch="ONE STORE.",
                 strip=("THE LAST CUSTOMER", "ONE STORE"),
                 clips=[dict(src=(2, 22), crop=(960, 520, 1640)), dict(src=(24, 46), crop=(960, 500, 1680))]),
            dict(vo='s02', min_dur=3.6, head="SIX NIGHTS.", hl=(0, 1), head_size=104,
                 card=("NIGHTS 1–6", "THE CLOCK · THE TILL · THE RAIN", "SIX NIGHTS.", INK),
                 stamp=("3:17", RED, 1.35), punch="SIX NIGHTS ON THIS REGISTER.",
                 strip=("NIGHTS 1–6", "SIX NIGHTS"),
                 clips=[dict(src=(46, 70), crop=(960, 480, 1640)), dict(src=(132, 160), crop=(960, 500, 1680))]),
            dict(vo='s03', min_dur=4.2, head="A HUNDRED LITTLE DECISIONS.", hl=(2,), head_size=70,
                 card=("THE CUSTOMERS", "PELL · DIB · MARLA", "EVERY CHOICE COUNTS", RED),
                 stamp=("CHOOSE.", TEAL, 2.0), punch="A HUNDRED LITTLE DECISIONS.",
                 strip=("PELL · DIB · MARLA", "100 DECISIONS"),
                 clips=[dict(src=(362, 396), crop=(960, 540, 1680)), dict(src=(506, 530), crop=(960, 540, 1680)),
                        dict(src=(140, 158), crop=(960, 540, 1680))]),
            dict(vo='s04', min_dur=4.9, head="AND ONE MYSTERY YOU NEVER EXPECTED.", hl=(2,), head_size=66,
                 card=("THE MYSTERY", "3:17 AM · JUNE ALVI · THE GLASS", "YOU NEVER EXPECTED", RED),
                 stamp=("3:17", RED, 2.35), punch="ONE MYSTERY YOU NEVER EXPECTED.",
                 strip=("3:17 AM · THE GLASS", "ONE MYSTERY"),
                 clips=[dict(src=(643, 656), crop=(640, 690, 1560)), dict(src=(2748, 2768), crop=(1120, 470, 1500)),
                        dict(src=(2755, 2772), crop=(780, 500, 1560))]),
            dict(vo='s05', min_dur=3.6, head="YOUR CHOICES WILL SHAPE THE STORY.", hl=(1,), head_size=72,
                 card=("YOUR CHOICES", "OPEN · STAY · TELL THE TRUTH", "SHAPE THE STORY", INK),
                 stamp=("YOURS.", TEAL, 1.75), punch="YOUR CHOICES SHAPE THE STORY.",
                 strip=("OPEN · STAY · TRUTH", "SHAPE THE STORY"),
                 clips=[dict(src=(384, 416), crop=(960, 540, 1680)), dict(src=(584, 600), crop=(740, 630, 1560)),
                        dict(src=(2776, 2794), crop=(700, 640, 1560))]),
            dict(vo='s06', min_dur=4.4, head="THE LAST CUSTOMER. YOUR SHIFT BEGINS.", hl=(3, 4), head_size=68,
                 card=("THE LAST CUSTOMER", "ONE STORE · SIX NIGHTS · THREE ENDINGS", "YOUR SHIFT BEGINS", TEAL),
                 stamp=("SHIFT.", TEAL, 1.55), punch="YOUR SHIFT BEGINS.",
                 strip=("THE LAST CUSTOMER", "YOUR SHIFT BEGINS"),
                 clips=[dict(src=(2818, 2840), crop=(960, 540, 1680)), dict(src=(3086, 3125), crop=(960, 540, 1500))]),
        ],
        beat_sfx=[(3, 'heartbeat', 2.7, 0.34), (4, 'whoosh', 0.8, 0.28), (5, 'bell', 1.6, 0.18)],
    ),
    'trailer': dict(
        game='BLITZ STUDIOS', style='trailer',
        frames_dir=GAME_FRAMES['customer'][0], max_frame=GAME_FRAMES['customer'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'trailer'),
        out=os.path.join(ROOT, 'blitz-studios-story-trailer-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=make_bg_studio_reveal,
        beat_bgs=[C.make_bg_store, V.make_bg_vac, D.make_bg_draft, make_bg_studio, make_bg_studio, make_bg_studio],
        beat_rain=[C.draw_rain, V.draw_rain, None, None, None, None],
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 80, 62), footer_bg=(14, 14, 20),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/',
        hdr_sub='STORY TRAILER', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(16, 15, 22), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='bolt', logo_beat=5, end_logo=True,
        verse="“Therefore, if anyone is in Christ,\nthe new creation has come:\nThe old has gone, the new is here!”",
        verse_size=44, verse_ls=62, verse_ref='2 CORINTHIANS 5:17',
        compact="THREE WORLDS  ·  ONE CREATOR  ·  ALL NEW",
        r1a="THREE WORLDS. THREE ORIGINAL EXPERIENCES.", r1b="ONE CREATOR MAKES ALL THINGS NEW.", r1c="WHAT IF YOU COULD START OVER?",
        gospel=["God loves to make things new.", "Not just new games. A new heart.", "Jesus gave his life on the cross",
                "and rose again, so anyone who trusts him", "starts over."],
        gospel_hl=(0, 2, 4),
        question="WHAT NEEDS TO BE MADE NEW IN YOU?",
        end_name="BLITZ STUDIOS", end_name_size=86,
        end_bg=(16, 15, 22), end_name_col=YELLOW,
        beats=[
            dict(vo='t01', min_dur=5.0, head="SOME STORIES BEGIN WITH A SIMPLE JOB.", hl=(5, 6), head_size=74,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "A SIMPLE JOB", TEAL),
                 stamp=("NIGHT SHIFT", TEAL, 1.7), punch="A SIMPLE JOB.",
                 strip=("THE LAST CUSTOMER", "A SIMPLE JOB"),
                 clips=[_clip('customer', (2, 22), (960, 520, 1600)), _clip('customer', (24, 46), (960, 500, 1640)),
                        _clip('customer', (46, 70), (960, 480, 1500))]),
            dict(vo='t02', min_dur=5.0, head="SOME BEGIN WITH A GUEST YOU SHOULDN'T ADMIT.", hl=(4, 5, 6, 7), head_size=62,
                 card=("THE VACANCY", "THE NIGHT DESK · TWELVE GUESTS", "DON'T LET HIM IN", RED),
                 stamp=("GUEST 12", RED, 2.0), punch="A GUEST YOU SHOULDN'T ADMIT.",
                 strip=("THE VACANCY", "GUEST 12"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (86, 110), (640, 360, 1100)),
                        _clip('vacancy', (1897, 1911), (590, 330, 1000))]),
            dict(vo='t03', min_dur=5.0, head="AND SOME BEGIN WHEN REALITY STOPS MAKING SENSE.", hl=(5, 6, 7), head_size=64,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "REALITY BREAKS", ORANGE),
                 stamp=("IMPOSSIBLE", ORANGE, 2.0), punch="REALITY STOPS MAKING SENSE.",
                 strip=("WRONG DIMENSION", "IMPOSSIBLE"),
                 clips=[_clip('dimension', (30, 58), (960, 540, 1600)), _clip('dimension', (1478, 1512), (960, 540, 1500)),
                        _clip('dimension', (1864, 1902), (960, 540, 1500))]),
            dict(vo='t04', min_dur=6.0, head="THREE WORLDS. THREE ORIGINAL EXPERIENCES.", hl=(0, 1, 2, 3, 4), head_size=70,
                 card=("THREE WORLDS", "THE LAST CUSTOMER · THE VACANCY · WRONG DIMENSION", "THREE ORIGINAL EXPERIENCES", INK),
                 stamp=("3 WORLDS", YELLOW, 2.2), punch="THREE ORIGINAL EXPERIENCES.",
                 strip=("3 GAMES · 1 STUDIO", "THREE WORLDS"),
                 clips=[_clip('customer', (362, 396), (960, 540, 1600)), _clip('vacancy', (1898, 1911), (600, 340, 1000)),
                        _clip('dimension', (62, 128), (960, 540, 1500)), _clip('customer', (506, 530), (960, 540, 1600)),
                        _clip('vacancy', (10, 38), (640, 400, 760)), _clip('dimension', (1592, 1630), (960, 480, 1700)),
                        _clip('customer', (643, 656), (700, 660, 1500)), _clip('vacancy', (86, 110), (640, 360, 1100)),
                        _clip('dimension', (1902, 1966), (960, 540, 1500))]),
            dict(vo='t05', min_dur=5.0, head="MYSTERY. HORROR. THE IMPOSSIBLE.", hl=(0, 1, 3), head_size=78,
                 card=("THE MOMENTS", "THE DOOR · THE GLASS · THE WALL", "MYSTERY. HORROR. THE IMPOSSIBLE.", RED),
                 stamp=("3 WORLDS", RED, 2.0), punch="MYSTERY. HORROR. THE IMPOSSIBLE.",
                 strip=("ONE STUDIO", "THREE WORLDS"),
                 clips=[_clip('customer', (584, 600), (760, 640, 1500)), _clip('vacancy', (1912, 1926), (640, 360, 1000)),
                        _clip('dimension', (1902, 1966), (960, 540, 1500)), _clip('customer', (2748, 2768), (1120, 470, 1500)),
                        _clip('customer', (3086, 3112), (960, 520, 1340))]),
            dict(vo='t06', min_dur=4.0, head="BLITZ STUDIOS. PLAY SOMETHING DIFFERENT.", hl=(0, 1, 3, 4), head_size=70,
                 card=("BLITZ STUDIOS", "THREE ORIGINAL GAMES · ONE STUDIO", "PLAY SOMETHING DIFFERENT", TEAL),
                 stamp=("ORIGINAL", TEAL, 1.6), punch="PLAY SOMETHING DIFFERENT.",
                 strip=("BLITZ STUDIOS", "PLAY SOMETHING DIFFERENT"),
                 clips=[_clip('customer', (3086, 3112), (960, 520, 1340))]),
        ],
        beat_sfx=[(1, 'heartbeat', 1.2, 0.32), (3, 'whoosh', 1.2, 0.34), (4, 'heartbeat', 0.5, 0.4),
                  (4, 'whoosh', 2.6, 0.3), (5, 'fanfare', 1.7, 0.3)],
    ),
    'fired': dict(
        game='THE VACANCY', style='fired',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'fired'),
        out=os.path.join(ROOT, 'fired-on-first-night-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='NIGHT ONE', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='rules',
        verse="“He saved us, not because of righteous\nthings we had done,\nbut because of his mercy.”",
        verse_size=42, verse_ls=60, verse_ref='TITUS 3:5',
        compact="RULES  ·  FAILURE  ·  GRACE",
        r1a="I FOLLOWED THE RULES. I DID EVERYTHING RIGHT.", r1b="GOOD RULES CAN'T SAVE ME. GRACE CAN.", r1c="SOUND FAMILIAR?",
        gospel=["I can never do enough to earn it.", "God saved us because of his mercy,", "not because of good things we had done.",
                "Jesus gave his life on the cross", "and rose again, so I can stop earning."],
        gospel_hl=(0, 3, 4),
        question="WHAT ARE YOU TRYING TO EARN?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='f01', min_dur=3.0, head="I LASTED EXACTLY ONE NIGHT AT THIS MOTEL.", hl=(3, 4), head_size=68,
                 card=("NIGHT ONE", "THE NIGHT DESK · 10:40 PM", "I LASTED ONE NIGHT", RED),
                 stamp=("ONE NIGHT", RED, 1.35), punch="ONE NIGHT. THAT'S IT.",
                 strip=("THE VACANCY · NIGHT ONE", "ONE NIGHT"),
                 clips=[_clip('vacancy', (54, 77), (640, 360, 1180), crop2=(628, 336, 980)),
                        _clip('vacancy', (60, 77), (660, 360, 900), crop2=(650, 350, 700))]),
            dict(vo='f02', min_dur=3.2, head="MY BOSS SAID TO FOLLOW THE RULES.", hl=(4, 5, 6), head_size=74,
                 card=("THE RULES", "CHECK THE BOOK · CHECK THE GLASS", "FOLLOW THE RULES", INK),
                 stamp=("THE RULES", TEAL, 1.5), punch="FOLLOW THE RULES.",
                 strip=("THE RULES", "FOLLOW THEM"),
                 clips=[_clip('vacancy', (78, 106), (640, 360, 1180), crop2=(632, 344, 960)),
                        _clip('vacancy', (1897, 1911), (590, 330, 1080))]),
            dict(vo='f03', min_dur=4.5, head="I THOUGHT I WAS DOING EVERYTHING RIGHT.", hl=(5, 6), head_size=66,
                 card=("THE INSPECTION", "THE BOOK · THE GLASS · THE PHONE", "DOING IT RIGHT", TEAL),
                 stamp=("BY THE BOOK", TEAL, 2.2), punch="EVERYTHING BY THE BOOK.",
                 strip=("INSPECT · CHECK · DECIDE", "BY THE BOOK"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (1899, 1911), (590, 330, 1080)),
                        _clip('vacancy', (1905, 1912), (600, 330, 900))]),
            dict(vo='f04', min_dur=4.2, head="APPARENTLY, I WAS NOT.", hl=(3,), head_size=88,
                 card=("THE OUTCOME", "GUEST GONE · SHIFT OVER", "APPARENTLY NOT", RED),
                 stamp=("FIRED.", RED, 1.15), punch="APPARENTLY, I WAS NOT.",
                 strip=("NIGHT ONE", "FIRED."),
                 clips=[_clip('vacancy', (1912, 1932), (640, 360, 1000)), _clip('vacancy', (1944, 1957), (640, 360, 880))]),
            dict(vo='f05', min_dur=4.4, head="THE VACANCY. I WOULDN'T SURVIVE ANOTHER SHIFT.", hl=(0, 1), head_size=66,
                 card=("THE VACANCY", "NIGHT ONE · TWELVE GUESTS", "WOULDN'T SURVIVE ANOTHER SHIFT", TEAL),
                 stamp=("SHIFT 2?", TEAL, 1.55), punch="I WOULDN'T SURVIVE ANOTHER SHIFT.",
                 strip=("THE VACANCY", "ANOTHER SHIFT?"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (3, 'heartbeat', 0.55, 0.4), (3, 'whoosh', 0.15, 0.26),
                  (4, 'bell', 1.6, 0.18)],
    ),
    'mirror': dict(
        game='THE VACANCY', style='mirror',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'mirror'),
        out=os.path.join(ROOT, 'dont-trust-the-mirror-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='HORROR HOOK', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='mirror',
        verse="“There is a way that appears to be right,\nbut in the end it leads to death.”",
        verse_size=46, verse_ls=64, verse_ref='PROVERBS 14:12',
        compact="THE MIRROR  ·  THE APPEARANCE  ·  THE TRUTH",
        r1a="THE MIRROR SHOWED A NORMAL GUEST.", r1b="SOMETHING WAS PRETENDING. SIN DOES TOO.", r1c="SOUND FAMILIAR?",
        gospel=["Sin can look normal. It can smile.", "But it leads to death.", "Jesus took that road for us.",
                "He gave his life on the cross", "and rose again, so we can walk his way."],
        gospel_hl=(0, 2, 3),
        question="WHAT LOOKS RIGHT BUT IS NOT?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='m01', min_dur=2.6, head="WHATEVER YOU DO... DON'T TRUST THE MIRROR.", hl=(5, 6, 7), head_size=60,
                 card=("THE GLASS", "THE MOTEL LOBBY · 10:40 PM", "DON'T TRUST THE MIRROR", RED),
                 stamp=("DON'T.", RED, 1.1), punch="DON'T TRUST THE MIRROR.",
                 strip=("THE VACANCY · 10:40 PM", "DON'T TRUST IT"),
                 clips=[_clip('vacancy', (58, 78), (890, 270, 620), crop2=(880, 260, 520))]),
            dict(vo='m02', min_dur=4.0, head="SOMETHING HERE IS PRETENDING TO BE NORMAL.", hl=(5, 6, 7), head_size=62,
                 card=("THE GUEST", "MIRA HOLT · ASKS FOR ROOM 2", "PRETENDING TO BE NORMAL", INK),
                 stamp=("NORMAL?", TEAL, 1.8), punch="SOMETHING IS PRETENDING.",
                 strip=("GUEST 01 / 12", "PRETENDING"),
                 clips=[_clip('vacancy', (82, 98), (640, 360, 1100), crop2=(640, 350, 900)),
                        _clip('vacancy', (108, 132), (760, 340, 900)),
                        _clip('vacancy', (186, 214), (890, 270, 700))]),
            dict(vo='m03', min_dur=4.4, head="AND THE LONGER YOU LOOK...", hl=(4, 5), head_size=78,
                 card=("THE CLUE", "THE BOOK · THE GLASS · THE GUEST", "LOOK LONGER", TEAL),
                 stamp=("LOOK.", TEAL, 2.2), punch="THE LONGER YOU LOOK...",
                 strip=("THE BOOK · THE GLASS", "LOOK LONGER"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (1898, 1911), (590, 330, 1000)),
                        _clip('vacancy', (1912, 1930), (640, 360, 1000))]),
            dict(vo='m04', min_dur=4.0, head="THE VACANCY. CHECK IN IF YOU DARE.", hl=(0, 1), head_size=72,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT", "CHECK IN IF YOU DARE", RED),
                 stamp=("DARE.", RED, 1.35), punch="CHECK IN IF YOU DARE.",
                 strip=("THE VACANCY", "CHECK IN IF YOU DARE"),
                 clips=[_clip('vacancy', (1898, 1911), (600, 330, 760), crop2=(600, 330, 560)),
                        _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.35, 0.34), (2, 'heartbeat', 0.5, 0.36), (3, 'whoosh', 0.1, 0.34),
                  (3, 'heartbeat', 0.55, 0.42), (3, 'bell', 1.5, 0.18)],
    ),
    'door': dict(
        game='WRONG DIMENSION', style='door',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'door'),
        out=os.path.join(ROOT, 'the-door-is-right-there-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='PUZZLE CHALLENGE', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='door',
        verse="“I am the door. Whoever enters through me\nwill be saved.”",
        verse_size=48, verse_ls=64, verse_ref='JOHN 10:9',
        compact="THE DOOR  ·  THE GAP  ·  THE WAY IN",
        r1a="THE DOOR WAS RIGHT THERE. I COULDN'T REACH IT.", r1b="JESUS IS THE DOOR. HE OPENS THE WAY.", r1c="SOUND FAMILIAR?",
        gospel=["I can't reach God on my own.", "Jesus is the door.", "He gave his life on the cross",
                "and rose again, so everyone", "who enters through him is saved."],
        gospel_hl=(0, 1, 3),
        question="HAVE YOU WALKED THROUGH THE DOOR?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='d01', min_dur=2.8, head="THE DOOR IS RIGHT THERE.", hl=(3, 4), head_size=88,
                 card=("ROOM 01 · THE GAP", "THE EXIT IS ACROSS THE GAP", "RIGHT THERE.", ORANGE),
                 stamp=("RIGHT THERE", ORANGE, 1.15), punch="THE DOOR IS RIGHT THERE.",
                 strip=("ROOM 01 / 15", "THE GAP"),
                 clips=[_clip('dimension', (26, 44), (960, 540, 1200), crop2=(960, 520, 900))]),
            dict(vo='d02', min_dur=3.2, head="BUT I CAN'T REACH IT.", hl=(4,), head_size=88,
                 card=("THE GAP", "WALK FORWARD · NO WAY ACROSS", "CAN'T REACH IT", INK),
                 stamp=("NO WAY", RED, 1.3), punch="I CAN'T REACH IT.",
                 strip=("ROOM 01 / 15", "NO WAY ACROSS"),
                 clips=[_clip('dimension', (60, 92), (960, 540, 1400), crop2=(960, 560, 1100)),
                        _clip('dimension', (92, 114), (960, 540, 1200))]),
            dict(vo='d03', min_dur=4.4, head="WAIT... I CAN JUST DO THIS?", hl=(4, 5), head_size=82,
                 card=("ROOM 13 · AROUND THE ROOM", "THE WALL IS THE FLOOR", "A NEW ANGLE", MINT),
                 stamp=("CLICK.", MINT, 1.6), punch="I CAN JUST DO THIS?",
                 strip=("ROOM 13 / 15", "A NEW ANGLE"),
                 clips=[_clip('dimension', (1473, 1479), (960, 540, 1400)), _clip('dimension', (1498, 1512), (960, 540, 1500)),
                        _clip('dimension', (1748, 1766), (960, 540, 1400))]),
            dict(vo='d04', min_dur=4.4, head="WRONG DIMENSION. CAN YOU SOLVE IT?", hl=(0, 1), head_size=74,
                 card=("ROOM 15 · WRONG DIMENSION", "WALKING ON THE WALL", "CAN YOU SOLVE IT?", TEAL),
                 stamp=("15 / 15", TEAL, 1.7), punch="CAN YOU SOLVE IT?",
                 strip=("ROOMS DONE", "15 / 15"),
                 clips=[_clip('dimension', (1864, 1902), (960, 540, 1500)), _clip('dimension', (1902, 1926), (960, 540, 1500)),
                        _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(2, 'click', 1.25, 0.42), (3, 'fanfare', 1.7, 0.3), (3, 'chime', 0.95, 0.17)],
    ),
    'judge': dict(
        game='THE VACANCY', style='judge',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'judge'),
        out=os.path.join(ROOT, 'your-job-is-to-judge-people-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='INTERACTIVE', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='gavel',
        verse="“Do not judge, or you too will be judged.\nFor in the same way you judge others,\nyou will be judged.”",
        verse_size=42, verse_ls=60, verse_ref='MATTHEW 7:1-2',
        compact="JUDGE  ·  MERCY  ·  THE HEART",
        r1a="I JUDGED EVERY GUEST. ONE WRONG CALL RUINS IT.", r1b="I NEED MERCY TOO. JESUS TOOK THE JUDGMENT.", r1c="SOUND FAMILIAR?",
        gospel=["I judge by what I see.", "But I have made wrong choices too.", "God is the judge, and He is fair.",
                "Jesus took my judgment on the cross", "and rose again, so I can be shown mercy."],
        gospel_hl=(0, 2, 3),
        question="WHO NEEDS YOUR MERCY TODAY?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='j01', min_dur=2.6, head="YOUR JOB IS TO JUDGE PEOPLE.", hl=(4, 5), head_size=78,
                 card=("GUEST 12", "THEO BRANT · THE NIGHT DESK", "JUDGE HIM.", RED),
                 stamp=("YOUR JOB", RED, 1.15), punch="YOUR JOB IS TO JUDGE PEOPLE.",
                 strip=("THE VACANCY · GUEST 12", "JUDGE HIM"),
                 clips=[_clip('vacancy', (1898, 1911), (600, 340, 1080), crop2=(592, 332, 920))]),
            dict(vo='j02', min_dur=3.2, head="NOT THEIR PERSONALITY.", hl=(2,), head_size=84,
                 card=("THE GUEST", "THEO BRANT · ROOM 7 · TWO NIGHTS", "NOT HIS PERSONALITY", INK),
                 stamp=("LOOK.", TEAL, 1.3), punch="NOT THEIR PERSONALITY.",
                 strip=("GUEST 12", "NOT PERSONALITY"),
                 clips=[_clip('vacancy', (1900, 1906), (610, 320, 900), crop2=(605, 318, 640)),
                        _clip('vacancy', (1902, 1908), (620, 360, 980))]),
            dict(vo='j03', min_dur=4.0, head="WHETHER THEY BELONG HERE.", hl=(2, 3), head_size=78,
                 card=("THE CLUES", "THE BOOK · THE GLASS · THE NAME CARD", "DO THEY BELONG?", RED),
                 stamp=("SURE?", RED, 1.9), punch="DO THEY BELONG HERE?",
                 strip=("THE BOOK · THE GLASS", "DO THEY BELONG?"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (1904, 1910), (610, 400, 820)),
                        _clip('vacancy', (1900, 1911), (590, 330, 1000))]),
            dict(vo='j04', min_dur=4.6, head="ONE WRONG DECISION COULD RUIN EVERYTHING.", hl=(1, 2), head_size=58,
                 card=("THE CHOICE", "STAY · OR LIFT THE PHONE", "ONE WRONG DECISION", INK),
                 stamp=("WRONG?", RED, 2.2), punch="ONE WRONG DECISION.",
                 strip=("INSPECT · JUDGE · CHOOSE", "ONE WRONG DECISION"),
                 clips=[_clip('vacancy', (1898, 1911), (600, 340, 980)), _clip('vacancy', (1905, 1912), (620, 360, 900)),
                        _clip('vacancy', (1912, 1928), (640, 360, 1000))]),
            dict(vo='j05', min_dur=5.2, head="THE VACANCY. THINK YOU CAN DO BETTER THAN ME?", hl=(0, 1), head_size=60,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT · ONE JOB", "CAN YOU DO BETTER?", TEAL),
                 stamp=("BETTER?", TEAL, 1.8), punch="THINK YOU CAN DO BETTER THAN ME?",
                 strip=("THE VACANCY", "DO BETTER THAN ME"),
                 clips=[_clip('vacancy', (1898, 1911), (590, 330, 1080)), _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (3, 'whoosh', 0.15, 0.3), (3, 'heartbeat', 0.55, 0.38),
                  (4, 'bell', 1.7, 0.18)],
    ),
    'ceiling': dict(
        game='WRONG DIMENSION', style='ceiling',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'ceiling'),
        out=os.path.join(ROOT, 'the-floor-is-the-ceiling-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='SURREAL GAMEPLAY', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='stairs',
        verse="“But many who are first will be last,\nand the last first.”",
        verse_size=48, verse_ls=64, verse_ref='MARK 10:31',
        compact="UPSIDE DOWN  ·  THE FIRST  ·  THE LAST",
        r1a="THE FLOOR IS THE CEILING. IT ALL WORKS.", r1b="GOD'S WAY IS UPSIDE DOWN: THE LAST FIRST.", r1c="SOUND FAMILIAR?",
        gospel=["God does not rank like I do.", "The proud go home. The humble are lifted.", "Jesus put himself last.",
                "He gave his life on the cross", "and rose again, so the last can be first."],
        gospel_hl=(0, 2, 3),
        question="HAVE YOU EVER FELT LAST?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='c01', min_dur=2.6, head="IN THIS GAME, THE FLOOR IS THE CEILING.", hl=(4, 7), head_size=62,
                 card=("WRONG DIMENSION", "THE FLOOR IS THE CEILING", "LOOK UP", ORANGE),
                 stamp=("FLOOR?", ORANGE, 1.2), punch="THE FLOOR IS THE CEILING.",
                 strip=("WRONG DIMENSION", "FLOOR = CEILING"),
                 clips=[_clip('dimension', (1138, 1156), (960, 500, 1400), crop2=(960, 470, 1100))]),
            dict(vo='c02', min_dur=3.6, head="THE STAIRS GO NOWHERE.", hl=(4,), head_size=86,
                 card=("STRANGE GEOMETRY", "PLATFORMS · RAMPS · NO FLOOR", "NOWHERE TO GO", INK),
                 stamp=("NOWHERE", MINT, 1.7), punch="THE STAIRS GO NOWHERE.",
                 strip=("ROOMS 02–06 / 15", "GO NOWHERE"),
                 clips=[_clip('dimension', (176, 208), (960, 560, 1450)), _clip('dimension', (240, 266), (960, 540, 1300)),
                        _clip('dimension', (420, 462), (960, 540, 1400))]),
            dict(vo='c03', min_dur=4.0, head="THE WALLS MAKE NO SENSE.", hl=(4,), head_size=82,
                 card=("THE WALLS", "DOOR FRAMES · STRIPES · UPSIDE DOWN", "NO SENSE", ORANGE),
                 stamp=("NO SENSE", ORANGE, 2.1), punch="THE WALLS MAKE NO SENSE.",
                 strip=("ROOMS 07–12 / 15", "NO SENSE"),
                 clips=[_clip('dimension', (778, 800), (960, 540, 1400)), _clip('dimension', (898, 930), (960, 540, 1400)),
                        _clip('dimension', (1014, 1034), (960, 540, 1450))]),
            dict(vo='c04', min_dur=4.8, head="AND SOMEHOW... IT ALL WORKS.", hl=(4, 5), head_size=82,
                 card=("THE ALIGNMENT", "EYE MARK · WALL FLOOR · DOORS", "IT ALL WORKS", MINT),
                 stamp=("WORKS.", MINT, 2.3), punch="IT ALL WORKS.",
                 strip=("ROOM 13–15 / 15", "IT ALL WORKS"),
                 clips=[_clip('dimension', (1472, 1477), (960, 540, 1400)), _clip('dimension', (1499, 1512), (960, 540, 1500)),
                        _clip('dimension', (1864, 1896), (960, 540, 1450)), _clip('dimension', (1910, 1930), (960, 540, 1450))]),
            dict(vo='c05', min_dur=5.0, head="WRONG DIMENSION. WELCOME TO THE IMPOSSIBLE.", hl=(0, 1), head_size=64,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "WELCOME TO THE IMPOSSIBLE", TEAL),
                 stamp=("15 / 15", TEAL, 1.7), punch="WELCOME TO THE IMPOSSIBLE.",
                 strip=("ROOMS DONE", "15 / 15"),
                 clips=[_clip('dimension', (1864, 1896), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(1, 'whoosh', 1.0, 0.3), (2, 'whoosh', 0.8, 0.3), (3, 'whoosh', 0.15, 0.38),
                  (3, 'chime', 1.3, 0.2), (4, 'fanfare', 1.8, 0.3)],
    ),
    'worst': dict(
        game='THE VACANCY', style='worst',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'worst'),
        out=os.path.join(ROOT, 'the-worst-motel-ever-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='COMEDY · SUSPENSE', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='onestar',
        verse="“Here is a trustworthy saying that deserves\nfull acceptance: Christ Jesus came into the world\nto save sinners—of whom I am the worst.”",
        verse_size=34, verse_ls=50, verse_ref='1 TIMOTHY 1:15',
        compact="WORST MOTEL  ·  WORST OF ME  ·  GRACE",
        r1a="THE WORST MOTEL EVER. TERRIBLE DECISIONS.", r1b="I AM THE WORST. JESUS CAME FOR ME.", r1c="SOUND FAMILIAR?",
        gospel=["I am the worst. And Jesus came for me.", "He did not come for perfect people.", "He came into the world to save sinners.",
                "He gave his life on the cross", "and rose again, so I can come home."],
        gospel_hl=(0, 2, 3),
        question="WHAT MAKES YOU THINK YOU'RE TOO FAR GONE?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='w01', min_dur=2.6, head="WELCOME TO THE WORST MOTEL IN EXISTENCE.", hl=(3,), head_size=62,
                 card=("THE VACANCY", "OPEN ALL NIGHT · ROUTE 9", "THE WORST MOTEL EVER", RED),
                 stamp=("WORST.", RED, 1.15), punch="THE WORST MOTEL IN EXISTENCE.",
                 strip=("THE VACANCY · MOTEL", "THE WORST"),
                 clips=[_clip('vacancy', (54, 76), (880, 250, 640), crop2=(872, 240, 540))]),
            dict(vo='w02', min_dur=4.0, head="BAD LIGHTING.", hl=(0, 1), head_size=100,
                 card=("THE LOBBY", "EMPTY · ONE BUZZING LIGHT", "BAD LIGHTING", INK),
                 stamp=("FLICKER.", TEAL, 1.3), punch="BAD LIGHTING.",
                 strip=("THE LOBBY", "BAD LIGHTING"),
                 clips=[_clip('vacancy', (186, 214), (640, 360, 1180)), _clip('vacancy', (54, 76), (640, 360, 1100)),
                        _clip('vacancy', (216, 240), (640, 360, 1100))]),
            dict(vo='w03', min_dur=4.0, head="STRANGER GUESTS.", hl=(1,), head_size=92,
                 card=("THE GUESTS", "MIRA HOLT · THEO BRANT", "STRANGER GUESTS", RED),
                 stamp=("STRANGE.", RED, 1.5), punch="STRANGER GUESTS.",
                 strip=("GUESTS 01 & 12", "STRANGER"),
                 clips=[_clip('vacancy', (78, 100), (640, 360, 1080)), _clip('vacancy', (100, 118), (700, 350, 1000)),
                        _clip('vacancy', (1898, 1911), (590, 330, 1080))]),
            dict(vo='w04', min_dur=4.6, head="AND APPARENTLY, A RECEPTIONIST WHO MAKES TERRIBLE DECISIONS.", hl=(6, 7), head_size=48,
                 card=("THE RECEPTIONIST", "INSPECT · JUDGE · CHOOSE", "TERRIBLE DECISIONS", RED),
                 stamp=("TERRIBLE.", RED, 2.2), punch="TERRIBLE DECISIONS.",
                 strip=("INSPECTING GUEST 12", "TERRIBLE DECISIONS"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (1900, 1906), (610, 320, 760)),
                        _clip('vacancy', (1904, 1910), (610, 400, 820)), _clip('vacancy', (1912, 1928), (640, 360, 1000))]),
            dict(vo='w05', min_dur=4.6, head="THE VACANCY. FIVE STARS? ABSOLUTELY NOT.", hl=(0, 1), head_size=64,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT · NO STARS", "FIVE STARS? ABSOLUTELY NOT.", INK),
                 stamp=("ONE STAR", RED, 1.75), punch="FIVE STARS? ABSOLUTELY NOT.",
                 strip=("THE VACANCY", "FIVE STARS? NO"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (1898, 1911), (580, 330, 1080)),
                        _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.28), (1, 'whoosh', 0.1, 0.26), (2, 'bell', 1.5, 0.18),
                  (3, 'whoosh', 0.12, 0.28), (4, 'bell', 1.7, 0.18)],
    ),
    'think': dict(
        game='WRONG DIMENSION', style='think',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'think'),
        out=os.path.join(ROOT, 'stop-thinking-normally-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='BRAIN TEASER', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='think',
        verse="“Do not conform to the pattern of this world,\nbut be transformed by the renewing of your mind.”",
        verse_size=38, verse_ls=56, verse_ref='ROMANS 12:2',
        compact="A NEW VIEW  ·  A NEW MIND  ·  LOOK AGAIN",
        r1a="STOP THINKING NORMALLY. LOOK AGAIN.", r1b="GOD OFFERS A BRAND NEW WAY TO THINK.", r1c="SOUND FAMILIAR?",
        gospel=["The world says look out for yourself.", "God says let him renew your mind.", "Jesus gave his life on the cross",
                "and rose again, so I can think", "like him instead of like everyone else."],
        gospel_hl=(0, 2, 3),
        question="WHAT THOUGHT DO YOU NEED TO CHANGE?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='n01', min_dur=2.6, head="STOP THINKING NORMALLY.", hl=(2, 3), head_size=84,
                 card=("ROOM 01 · THE GAP", "A DOOR · A GAP · AN EYE MARK", "STOP THINKING NORMALLY", ORANGE),
                 stamp=("STOP.", ORANGE, 1.15), punch="STOP THINKING NORMALLY.",
                 strip=("ROOM 01 / 15", "STOP THINKING"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300))]),
            dict(vo='n02', min_dur=3.8, head="THE OBVIOUS SOLUTION WON'T WORK.", hl=(1, 2), head_size=68,
                 card=("THE OBVIOUS WAY", "WALK FORWARD · NO BRIDGE", "IT WON'T WORK", INK),
                 stamp=("NOPE.", RED, 1.6), punch="THE OBVIOUS WAY WON'T WORK.",
                 strip=("ROOM 01 · THE GAP", "WON'T WORK"),
                 clips=[_clip('dimension', (60, 92), (960, 540, 1400)), _clip('dimension', (92, 128), (960, 540, 1300))]),
            dict(vo='n03', min_dur=4.6, head="YOU NEED TO LOOK AT THE ROOM DIFFERENTLY.", hl=(6, 7), head_size=56,
                 card=("ROOM 13–14 / 15", "THE WALL IS THE FLOOR", "LOOK DIFFERENTLY", TEAL),
                 stamp=("LOOK AGAIN", MINT, 2.2), punch="LOOK AT THE ROOM DIFFERENTLY.",
                 strip=("ROOM 13–14 / 15", "LOOK AGAIN"),
                 clips=[_clip('dimension', (1472, 1477), (960, 540, 1400)), _clip('dimension', (1499, 1512), (960, 540, 1500)),
                        _clip('dimension', (1748, 1766), (960, 540, 1400)), _clip('dimension', (1770, 1816), (960, 540, 1500))]),
            dict(vo='n04', min_dur=4.6, head="THAT'S WHAT I WAS MISSING.", hl=(0,), head_size=78,
                 card=("ROOM 15 · WRONG DIMENSION", "THE PATH LINES UP", "THAT'S WHAT I WAS MISSING", MINT),
                 stamp=("THERE.", MINT, 1.4), punch="THAT'S WHAT I WAS MISSING.",
                 strip=("ROOM 15 / 15", "IT LINES UP"),
                 clips=[_clip('dimension', (1870, 1896), (960, 540, 1450)), _clip('dimension', (1902, 1926), (960, 540, 1450)),
                        _clip('dimension', (1968, 2030), (960, 560, 1250))]),
            dict(vo='n05', min_dur=4.6, head="WRONG DIMENSION. THINK DIFFERENTLY.", hl=(0, 1), head_size=74,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "THINK DIFFERENTLY", TEAL),
                 stamp=("THINK.", TEAL, 1.6), punch="THINK DIFFERENTLY.",
                 strip=("WRONG DIMENSION", "THINK DIFFERENTLY"),
                 clips=[_clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(1, 'whoosh', 1.2, 0.3), (3, 'chime', 0.5, 0.26), (3, 'fanfare', 1.3, 0.26), (4, 'fanfare', 1.8, 0.3)],
    ),
    'shift': dict(
        game='THE VACANCY', style='shift',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'shift'),
        out=os.path.join(ROOT, 'would-you-survive-this-shift-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='NIGHT SHIFT CHALLENGE', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='key',
        verse="“Even though I walk through the darkest valley,\nI will fear no evil, for you are with me;\nyour rod and your staff, they comfort me.”",
        verse_size=38, verse_ls=54, verse_ref='PSALM 23:4',
        compact="ONE NIGHT  ·  ONE SHIFT  ·  NOT ALONE",
        r1a="ONE NIGHT. EVERY GUEST. ONE WRONG CALL.", r1b="GOD IS WITH ME IN THE DARKEST VALLEY.", r1c="SOUND FAMILIAR?",
        gospel=["I do not have to fear the dark.", "God is with me in the darkest valley.", "His rod and staff comfort me.",
                "Jesus gave his life on the cross", "and rose again, so I never walk alone."],
        gospel_hl=(0, 2, 3),
        question="WHAT GETS YOU THROUGH A SCARY NIGHT?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='s01', min_dur=2.8, head="YOU HAVE ONE NIGHT TO SURVIVE.", hl=(2, 3, 5), head_size=76,
                 card=("THE VACANCY", "10:40 PM · THE NIGHT DESK", "ONE NIGHT TO SURVIVE", RED),
                 stamp=("ONE NIGHT", RED, 1.15), punch="ONE NIGHT. SURVIVE IT.",
                 strip=("THE VACANCY · 10:40 PM", "ONE NIGHT"),
                 clips=[_clip('vacancy', (54, 76), (880, 250, 640), crop2=(872, 240, 540)),
                        _clip('vacancy', (186, 214), (640, 360, 1180))]),
            dict(vo='s02', min_dur=3.8, head="EVERY GUEST HAS SOMETHING SUSPICIOUS ABOUT THEM.", hl=(1, 4), head_size=58,
                 card=("GUEST 01", "MIRA HOLT · ASKS FOR ROOM 2", "SOMETHING IS OFF", INK),
                 stamp=("SUSPICIOUS.", RED, 1.5), punch="EVERY GUEST. SOMETHING OFF.",
                 strip=("GUEST 01 / 12", "SUSPICIOUS"),
                 clips=[_clip('vacancy', (78, 100), (640, 360, 1080)), _clip('vacancy', (100, 118), (700, 350, 1000)),
                        _clip('vacancy', (1898, 1911), (590, 330, 1080))]),
            dict(vo='s03', min_dur=4.6, head="YOU HAVE TO FIND OUT WHO'S NORMAL...", hl=(3, 4, 6), head_size=66,
                 card=("THE CLUES", "THE BOOK · THE GLASS · THE NAME CARD", "WHO'S NORMAL?", TEAL),
                 stamp=("CHECK.", TEAL, 1.9), punch="FIND OUT WHO'S NORMAL.",
                 strip=("INSPECTING GUEST 12", "WHO'S NORMAL?"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (1900, 1906), (610, 320, 760)),
                        _clip('vacancy', (1904, 1910), (610, 400, 820)), _clip('vacancy', (1899, 1911), (700, 360, 1100))]),
            dict(vo='s04', min_dur=4.6, head="AND WHO'S A PROBLEM.", hl=(1, 3), head_size=88,
                 card=("THE DECISION", "STAY · OR LIFT THE PHONE", "WHO'S A PROBLEM?", INK),
                 stamp=("PROBLEM.", RED, 2.0), punch="AND WHO'S A PROBLEM.",
                 strip=("STAY OR CALL", "WHO'S A PROBLEM?"),
                 clips=[_clip('vacancy', (1912, 1928), (640, 360, 1000)), _clip('vacancy', (1898, 1911), (600, 340, 980)),
                        _clip('vacancy', (1918, 1930), (660, 360, 900))]),
            dict(vo='s05', min_dur=4.8, head="BUT ONE MISTAKE COULD END YOUR SHIFT.", hl=(2, 4, 6), head_size=62,
                 card=("THE HALLWAY", "ONE WRONG CALL · SHIFT OVER", "ONE MISTAKE ENDS IT", RED),
                 stamp=("END IT.", RED, 2.2), punch="ONE MISTAKE ENDS YOUR SHIFT.",
                 strip=("THE HALLWAY", "ONE MISTAKE"),
                 clips=[_clip('vacancy', (186, 214), (640, 360, 1180)), _clip('vacancy', (54, 76), (640, 360, 1100)),
                        _clip('vacancy', (90, 130), (700, 360, 1000))]),
            dict(vo='s06', min_dur=4.4, head="THE VACANCY. PLAY NOW.", hl=(0, 1), head_size=80,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT", "PLAY NOW", TEAL),
                 stamp=("PLAY NOW", TEAL, 1.5), punch="PLAY NOW.",
                 strip=("THE VACANCY", "PLAY NOW"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (1898, 1911), (580, 330, 1080)),
                        _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'bell', 1.5, 0.18), (3, 'whoosh', 0.12, 0.28),
                  (4, 'heartbeat', 0.35, 0.38), (4, 'heartbeat', 1.35, 0.34), (4, 'bell', 2.1, 0.2),
                  (5, 'bell', 1.6, 0.18)],
    ),
    'wrongin': dict(
        game='THE VACANCY', style='wrongin',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'wrongin'),
        out=os.path.join(ROOT, 'i-let-the-wrong-person-in-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='STORY · SUSPENSE', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='open',
        verse="“Above all else, guard your heart,\nfor everything you do flows from it.”",
        verse_size=46, verse_ls=64, verse_ref='PROVERBS 4:23',
        compact="THE WRONG DOOR  ·  THE HEART  ·  GUARD IT",
        r1a="I LET THE WRONG PERSON IN. I MISSED THE CLUE.", r1b="GUARD YOUR HEART. EVERYTHING FLOWS FROM IT.", r1c="SOUND FAMILIAR?",
        gospel=["I let the wrong things in.", "I missed what mattered most.", "God says guard your heart.",
                "Jesus gave his life on the cross", "and rose again, so my heart can be his."],
        gospel_hl=(0, 2, 3),
        question="WHO DID YOU LET IN THAT YOU SHOULDN'T HAVE?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='n01', min_dur=2.6, head="I LET THE WRONG PERSON IN.", hl=(3, 4, 5), head_size=80,
                 card=("THE ADMIT", "ONE CLICK · THE DOOR OPENS", "WRONG PERSON", RED),
                 stamp=("WRONG.", RED, 1.05), punch="I LET THE WRONG PERSON IN.",
                 strip=("THE VACANCY · NIGHT DESK", "LET IN"),
                 clips=[_clip('vacancy', (1912, 1928), (640, 360, 1000), crop2=(632, 350, 860)),
                        _clip('vacancy', (1898, 1911), (600, 340, 980))]),
            dict(vo='n02', min_dur=3.8, head="AT FIRST, EVERYTHING SEEMED FINE.", hl=(2, 3, 4), head_size=70,
                 card=("THE GUEST", "THEO BRANT · ROOM 7", "SEEMED FINE", INK),
                 stamp=("FINE.", TEAL, 1.6), punch="EVERYTHING SEEMED FINE.",
                 strip=("GUEST 12 / 12", "SEEMED FINE"),
                 clips=[_clip('vacancy', (1898, 1911), (590, 330, 1080)), _clip('vacancy', (1911, 1934), (640, 360, 900))]),
            dict(vo='n03', min_dur=4.6, head="THEN I NOTICED SOMETHING I SHOULD'VE SEEN EARLIER.", hl=(2, 3, 6, 7), head_size=52,
                 card=("THE CLUE", "NO REFLECTION IN THE GLASS", "I MISSED IT", RED),
                 stamp=("MISSED IT.", RED, 2.2), punch="SOMETHING I SHOULD'VE SEEN.",
                 strip=("THE GLASS", "MISSED IT"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (1912, 1924), (660, 350, 920)),
                        _clip('vacancy', (90, 130), (700, 360, 1000))]),
            dict(vo='n04', min_dur=4.6, head="AND SUDDENLY, THIS WASN'T JUST A MOTEL ANYMORE.", hl=(1, 4, 6, 7), head_size=54,
                 card=("THE HORROR", "THE NIGHT DESK · 6:20 AM", "NOT JUST A MOTEL", RED),
                 stamp=("NOT A MOTEL.", RED, 2.0), punch="NOT JUST A MOTEL ANYMORE.",
                 strip=("THE VACANCY · 6:20 AM", "NOT JUST A MOTEL"),
                 clips=[_clip('vacancy', (1898, 1911), (580, 330, 1080)), _clip('vacancy', (1912, 1928), (640, 360, 1000)),
                        _clip('vacancy', (1944, 1957), (640, 360, 880))]),
            dict(vo='n05', min_dur=4.4, head="THE VACANCY. DON'T MAKE MY MISTAKE.", hl=(0, 1, 4, 5), head_size=66,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT", "DON'T MAKE MY MISTAKE", TEAL),
                 stamp=("DON'T.", TEAL, 1.5), punch="DON'T MAKE MY MISTAKE.",
                 strip=("THE VACANCY", "DON'T MAKE MY MISTAKE"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'bell', 1.5, 0.18), (2, 'heartbeat', 0.4, 0.34),
                  (3, 'whoosh', 0.15, 0.3), (3, 'heartbeat', 0.55, 0.4), (4, 'bell', 1.6, 0.18)],
    ),
    'rules': dict(
        game='THE VACANCY', style='rules',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'rules'),
        out=os.path.join(ROOT, 'the-motel-has-rules-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='MYSTERY TRAILER', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='rules',
        verse="“If you love me, keep my commands.”",
        verse_size=52, verse_ls=70, verse_ref='JOHN 14:15',
        compact="THE RULES  ·  THE SHIFT  ·  KEEP THEM",
        r1a="THIS MOTEL HAS RULES. I BREAK THEM.", r1b="IF YOU LOVE ME, KEEP MY COMMANDS.", r1c="SOUND FAMILIAR?",
        gospel=["I break the rules every day.", "God says, if you love me, keep my commands.", "I cannot keep them alone.",
                "Jesus kept them all, gave his life on the cross", "and rose again, so I can follow him."],
        gospel_hl=(0, 1, 3),
        question="WHICH RULE IS HARDEST FOR YOU TO KEEP?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='r01', min_dur=2.8, head="THIS MOTEL HAS RULES.", hl=(1, 3), head_size=84,
                 card=("THE VACANCY", "OPEN ALL NIGHT · ROUTE 9", "THIS MOTEL HAS RULES", RED),
                 stamp=("RULES.", RED, 1.15), punch="THIS MOTEL HAS RULES.",
                 strip=("THE VACANCY · MOTEL", "THE RULES"),
                 clips=[_clip('vacancy', (54, 76), (880, 250, 640), crop2=(872, 240, 540)),
                        _clip('vacancy', (186, 214), (640, 360, 1180))]),
            dict(vo='r02', min_dur=3.8, head="FOLLOW THEM, AND MAYBE YOU'LL SURVIVE.", hl=(0, 5), head_size=62,
                 card=("THE REGISTER", "CHECK THE BOOK · CHECK THE GLASS", "FOLLOW THE RULES", INK),
                 stamp=("FOLLOW.", TEAL, 1.5), punch="FOLLOW THEM. SURVIVE.",
                 strip=("THE RECEPTION", "FOLLOW THEM"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (78, 100), (640, 360, 1080)),
                        _clip('vacancy', (186, 214), (640, 360, 1180))]),
            dict(vo='r03', min_dur=4.6, head="BREAK THEM...", hl=(0, 1), head_size=104,
                 card=("THE GUEST", "MIRA HOLT · THEO BRANT", "BREAK THEM", RED),
                 stamp=("BREAK.", RED, 1.9), punch="BREAK THEM...",
                 strip=("GUESTS 01 & 12", "BREAK THEM"),
                 clips=[_clip('vacancy', (1898, 1911), (590, 330, 1080)), _clip('vacancy', (1900, 1906), (610, 320, 760)),
                        _clip('vacancy', (1904, 1910), (610, 400, 820)), _clip('vacancy', (1912, 1924), (660, 350, 920))]),
            dict(vo='r04', min_dur=5.4, head="AND YOU MIGHT DISCOVER WHY NOBODY WANTS TO WORK HERE.", hl=(3, 5, 6, 8), head_size=48,
                 card=("THE HALLWAY", "NOBODY WANTS TO WORK HERE", "NOW YOU KNOW WHY", RED),
                 stamp=("WHY?", RED, 2.4), punch="WHY NOBODY WANTS TO WORK HERE.",
                 strip=("THE HALLWAY", "NOBODY WANTS THIS JOB"),
                 clips=[_clip('vacancy', (186, 214), (640, 360, 1180)), _clip('vacancy', (54, 76), (640, 360, 1100)),
                        _clip('vacancy', (90, 130), (700, 360, 1000)), _clip('vacancy', (1944, 1957), (640, 360, 880))]),
            dict(vo='r05', min_dur=4.4, head="THE VACANCY. YOUR SHIFT STARTS NOW.", hl=(0, 1), head_size=68,
                 card=("THE VACANCY", "TWELVE GUESTS · ONE NIGHT", "YOUR SHIFT STARTS NOW", TEAL),
                 stamp=("YOUR SHIFT", TEAL, 1.5), punch="YOUR SHIFT STARTS NOW.",
                 strip=("THE VACANCY", "YOUR SHIFT STARTS NOW"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (1898, 1911), (580, 330, 1080)),
                        _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'bell', 1.5, 0.18), (2, 'whoosh', 0.12, 0.3),
                  (3, 'heartbeat', 0.4, 0.4), (3, 'heartbeat', 1.6, 0.36), (3, 'whoosh', 0.15, 0.3),
                  (3, 'bell', 2.6, 0.2), (4, 'bell', 1.6, 0.18)],
    ),
    'trailer2': dict(
        game='THE VACANCY', style='trailer2',
        frames_dir=GAME_FRAMES['vacancy'][0], max_frame=GAME_FRAMES['vacancy'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'trailer2'),
        out=os.path.join(ROOT, 'the-vacancy-cinematic-trailer-ad-short.mp4'),
        bg=V.make_bg_vac, bg_rev=V.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 70, 50), footer_bg=(16, 14, 12),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/the-vacancy/',
        hdr_sub='CINEMATIC TRAILER', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='sign',
        verse="“Do not forget to show hospitality to strangers,\nfor by so doing some people have shown\nhospitality to angels without knowing it.”",
        verse_size=34, verse_ls=50, verse_ref='HEBREWS 13:2',
        compact="EVERY GUEST  ·  EVERY DOOR  ·  HOSPITALITY",
        r1a="EVERY GUEST HAS A STORY. SOME SHOULD NEVER BE ADMITTED.", r1b="GOD SAYS: SHOW HOSPITALITY TO STRANGERS.", r1c="SOUND FAMILIAR?",
        gospel=["I want to turn strangers away.", "God says, show hospitality to them.", "Some have welcomed angels without knowing it.",
                "Jesus opened the door for me on the cross", "and rose again, so I can open it for others."],
        gospel_hl=(0, 1, 3),
        question="HAVE YOU EVER HELPED A STRANGER WHO TURNED OUT TO BE MORE THAN YOU THOUGHT?",
        end_name="THE VACANCY", end_name_size=86,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='t01', min_dur=3.8, head="EVERY MOTEL HAS A STORY.", hl=(1, 4), head_size=80,
                 card=("THE VACANCY", "OPEN ALL NIGHT · ROUTE 9", "EVERY MOTEL HAS A STORY", INK),
                 stamp=("A STORY.", TEAL, 1.2), punch="EVERY MOTEL HAS A STORY.",
                 strip=("THE VACANCY · NIGHT", "A STORY"),
                 clips=[_clip('vacancy', (54, 76), (880, 250, 640), crop2=(872, 240, 540)),
                        _clip('vacancy', (186, 214), (640, 360, 1180))]),
            dict(vo='t02', min_dur=4.6, head="EVERY GUEST HAS A REASON TO STAY.", hl=(1, 4, 6), head_size=66,
                 card=("THE REGISTER", "CHECK THE BOOK · CHECK THE GLASS", "A REASON TO STAY", INK),
                 stamp=("A REASON.", TEAL, 1.7), punch="EVERY GUEST HAS A REASON.",
                 strip=("THE RECEPTION", "A REASON TO STAY"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (78, 100), (640, 360, 1080)),
                        _clip('vacancy', (186, 214), (640, 360, 1180))]),
            dict(vo='t03', min_dur=5.4, head="BUT SOME STORIES SHOULD NEVER BE TOLD.", hl=(1, 4, 5, 6), head_size=62,
                 card=("THE GUESTS", "MIRA HOLT · JUNE TALBOT · THEO BRANT", "NEVER BE TOLD", RED),
                 stamp=("NEVER.", RED, 2.2), punch="SOME STORIES SHOULD NEVER BE TOLD.",
                 strip=("GUESTS 01 · 02 · 12", "NEVER BE TOLD"),
                 clips=[_clip('vacancy', (78, 100), (640, 360, 1080)), _clip('vacancy', (1900, 1906), (610, 320, 760)),
                        _clip('vacancy', (1904, 1910), (610, 400, 820)), _clip('vacancy', (1898, 1911), (590, 330, 1080))]),
            dict(vo='t04', min_dur=5.4, head="AND SOME GUESTS SHOULD NEVER BE ADMITTED.", hl=(1, 4, 5, 6), head_size=60,
                 card=("THE CORRIDOR", "GUEST 12 · THEO BRANT · 6:20 AM", "NEVER BE ADMITTED", RED),
                 stamp=("NEVER.", RED, 2.3), punch="SOME GUESTS SHOULD NEVER BE ADMITTED.",
                 strip=("THE CORRIDOR · 6:20 AM", "NEVER ADMITTED"),
                 clips=[_clip('vacancy', (1898, 1911), (580, 330, 1080)), _clip('vacancy', (1912, 1924), (660, 350, 920)),
                        _clip('vacancy', (1912, 1928), (640, 360, 1000)), _clip('vacancy', (1944, 1957), (640, 360, 880))]),
            dict(vo='t05', min_dur=4.6, head="YOUR CHOICES. YOUR SHIFT. YOUR SURVIVAL.", hl=(1, 3, 5), head_size=70,
                 card=("THE SHIFT", "INSPECT · JUDGE · CHOOSE", "YOUR CHOICES. YOUR SHIFT.", TEAL),
                 stamp=("YOURS.", TEAL, 1.8), punch="YOUR CHOICES. YOUR SHIFT. YOUR SURVIVAL.",
                 strip=("INSPECT · JUDGE · CHOOSE", "YOUR SURVIVAL"),
                 clips=[_clip('vacancy', (8, 44), (640, 400, 700)), _clip('vacancy', (1912, 1928), (640, 360, 1000)),
                        _clip('vacancy', (186, 214), (640, 360, 1180)), _clip('vacancy', (1944, 1957), (640, 360, 880))]),
            dict(vo='t06', min_dur=4.4, head="THE VACANCY. AN ORIGINAL GAME FROM BLITZ STUDIOS.", hl=(0, 1, 6, 7), head_size=52,
                 card=("THE VACANCY", "AN ORIGINAL GAME FROM BLITZ STUDIOS", "PLAY NOW", TEAL),
                 stamp=("PLAY NOW", TEAL, 1.5), punch="AN ORIGINAL GAME FROM BLITZ STUDIOS.",
                 strip=("THE VACANCY", "BLITZ STUDIOS"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (1898, 1911), (580, 330, 1080)),
                        _clip('vacancy', (1944, 1957), (640, 360, 880))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'bell', 1.5, 0.18), (2, 'whoosh', 0.15, 0.28),
                  (3, 'heartbeat', 0.4, 0.38), (3, 'heartbeat', 1.6, 0.34), (3, 'bell', 2.4, 0.2),
                  (4, 'whoosh', 0.2, 0.3), (4, 'fanfare', 1.6, 0.24), (5, 'fanfare', 1.7, 0.28)],
    ),
    'path': dict(
        game='WRONG DIMENSION', style='path',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'path'),
        out=os.path.join(ROOT, 'i-found-a-secret-path-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='DISCOVERY · PUZZLE', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='magnifier',
        verse="“Ask and it will be given to you; seek and you will find;\nknock and the door will be opened to you.”",
        verse_size=40, verse_ls=56, verse_ref='MATTHEW 7:7',
        compact="STUCK  ·  LOOK AGAIN  ·  ASK AND SEEK",
        r1a="STUCK FOR TEN MINUTES. THE ANSWER WAS RIGHT THERE.", r1b="ASK. SEEK. KNOCK. THE DOOR OPENS.", r1c="SOUND FAMILIAR?",
        gospel=["I was stuck. I tried everything.", "God says: ask, seek, knock.", "The door opens to everyone who knocks.",
                "Jesus gave his life on the cross", "and rose again, so I can find my way out."],
        gospel_hl=(0, 1, 3),
        question="WHAT WERE YOU LOOKING FOR THAT WAS RIGHT IN FRONT OF YOU?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='a01', min_dur=2.6, head="I WAS STUCK IN THIS ROOM FOR TEN MINUTES.", hl=(2, 7, 8), head_size=58,
                 card=("ROOM 01 · THE GAP", "A DOOR · A GAP · NO WAY ACROSS", "STUCK", RED),
                 stamp=("STUCK.", RED, 1.15), punch="TEN MINUTES. STILL STUCK.",
                 strip=("ROOM 01 / 15", "STUCK"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 530, 1000)),
                        _clip('dimension', (60, 76), (960, 540, 1200))]),
            dict(vo='a02', min_dur=3.8, head="I TRIED EVERYTHING.", hl=(1, 2), head_size=88,
                 card=("THE ROOM", "WALK FORWARD · LOOK AROUND", "NOTHING WORKS", INK),
                 stamp=("NOTHING.", ORANGE, 1.6), punch="I TRIED EVERYTHING.",
                 strip=("ROOM 01 · THE GAP", "EVERYTHING"),
                 clips=[_clip('dimension', (60, 92), (960, 540, 1400)), _clip('dimension', (92, 120), (960, 540, 1300)),
                        _clip('dimension', (176, 208), (960, 560, 1450))]),
            dict(vo='a03', min_dur=4.6, head="THEN I NOTICED THIS.", hl=(2, 3, 4), head_size=84,
                 card=("ROOM 13–14 / 15", "THE WALL IS THE FLOOR", "LOOK AGAIN", TEAL),
                 stamp=("THIS.", MINT, 2.2), punch="THEN I NOTICED THIS.",
                 strip=("ROOM 13–14 / 15", "THIS"),
                 clips=[_clip('dimension', (1472, 1477), (960, 540, 1400)), _clip('dimension', (1499, 1512), (960, 540, 1500)),
                        _clip('dimension', (1748, 1766), (960, 540, 1400)), _clip('dimension', (1770, 1816), (960, 540, 1500))]),
            dict(vo='a04', min_dur=4.6, head="THE SOLUTION WAS RIGHT IN FRONT OF ME.", hl=(1, 3, 5, 6), head_size=58,
                 card=("ROOM 15 · WRONG DIMENSION", "THE PATH WAS THERE ALL ALONG", "RIGHT IN FRONT OF ME", MINT),
                 stamp=("THERE.", MINT, 1.5), punch="RIGHT IN FRONT OF ME.",
                 strip=("ROOM 15 / 15", "RIGHT THERE"),
                 clips=[_clip('dimension', (1864, 1896), (960, 540, 1450)), _clip('dimension', (1902, 1926), (960, 540, 1450)),
                        _clip('dimension', (1968, 2030), (960, 560, 1250))]),
            dict(vo='a05', min_dur=4.4, head="WRONG DIMENSION. FIND YOUR WAY OUT.", hl=(0, 1), head_size=66,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "FIND YOUR WAY OUT", TEAL),
                 stamp=("15 / 15", TEAL, 1.6), punch="FIND YOUR WAY OUT.",
                 strip=("ROOMS DONE", "15 / 15"),
                 clips=[_clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'whoosh', 0.8, 0.26), (2, 'chime', 0.5, 0.28),
                  (2, 'fanfare', 1.3, 0.24), (3, 'whoosh', 0.15, 0.3), (4, 'fanfare', 1.8, 0.3)],
    ),
    'solve': dict(
        game='WRONG DIMENSION', style='solve',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'solve'),
        out=os.path.join(ROOT, 'can-you-solve-it-before-me-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='PUZZLE CHALLENGE', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='think',
        countdown=dict(beat=1, count=5, x=884, y=452),
        verse="“Trust in the Lord with all your heart\nand lean not on your own understanding;\nin all your ways submit to him,\nand he will make your paths straight.”",
        verse_size=34, verse_ls=48, verse_ref='PROVERBS 3:5-6',
        compact="FIVE SECONDS  ·  A NEW ANGLE  ·  TRUST",
        r1a="FIVE SECONDS. THE ROOM LOOKED IMPOSSIBLE.", r1b="TRUST GOD. HE MAKES THE PATHS STRAIGHT.", r1c="SOUND FAMILIAR?",
        gospel=["My own way of seeing is too small.", "God says: trust me, do not lean on yourself.", "He makes my paths straight.",
                "Jesus trusted the Father all the way to the cross", "and rose again, so I can trust him with my road."],
        gospel_hl=(0, 1, 3),
        question="WHEN WAS YOUR OWN WAY OF SEEING SOMETHING WRONG?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='b01', min_dur=2.6, head="I'LL GIVE YOU FIVE SECONDS TO SOLVE THIS.", hl=(3, 4, 6, 7), head_size=58,
                 card=("ROOM 01 · THE GAP", "A DOOR · A GAP · AN EYE MARK", "FIVE SECONDS", RED),
                 stamp=("5 SEC.", RED, 1.0), punch="FIVE SECONDS. GO.",
                 strip=("ROOM 01 / 15", "FIVE SECONDS"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 520, 900)),
                        _clip('dimension', (60, 76), (960, 540, 1200))]),
            dict(vo='b02', min_dur=5.0, head="THREE... TWO... ONE...", hl=(), head_size=100,
                 card=("THE PUZZLE", "THE OBVIOUS WAY DOESN'T WORK", "KEEP LOOKING", INK),
                 stamp=("TICK.", ORANGE, 2.3), punch="THREE... TWO... ONE...",
                 strip=("ROOM 01 · THE GAP", "3 · 2 · 1"),
                 clips=[_clip('dimension', (60, 92), (960, 540, 1400)), _clip('dimension', (92, 120), (960, 540, 1300)),
                        _clip('dimension', (176, 208), (960, 560, 1450))]),
            dict(vo='b03', min_dur=4.6, head="DID YOU GET IT?", hl=(3,), head_size=104,
                 card=("ROOM 13–14 / 15", "THE WALL IS THE FLOOR", "LOOK AGAIN", TEAL),
                 stamp=("GOT IT?", MINT, 2.2), punch="DID YOU GET IT?",
                 strip=("ROOM 13–15 / 15", "DID YOU GET IT?"),
                 clips=[_clip('dimension', (1472, 1477), (960, 540, 1400)), _clip('dimension', (1499, 1512), (960, 540, 1500)),
                        _clip('dimension', (1770, 1816), (960, 540, 1500)), _clip('dimension', (1864, 1896), (960, 540, 1450))]),
            dict(vo='b04', min_dur=4.4, head="WRONG DIMENSION. TRY IT FOR YOURSELF.", hl=(0, 1), head_size=64,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "TRY IT FOR YOURSELF", TEAL),
                 stamp=("YOUR TURN", TEAL, 1.5), punch="TRY IT FOR YOURSELF.",
                 strip=("WRONG DIMENSION", "TRY IT FOR YOURSELF"),
                 clips=[_clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'heartbeat', 0.4, 0.32), (2, 'chime', 0.4, 0.26),
                  (2, 'fanfare', 1.4, 0.24), (3, 'fanfare', 1.8, 0.3)],
    ),
    'logic': dict(
        game='WRONG DIMENSION', style='logic',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'logic'),
        out=os.path.join(ROOT, 'this-puzzle-has-no-logic-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='CURIOSITY · PUZZLE', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='stairs',
        verse="“But God chose the foolish things of the world\nto shame the wise; God chose the weak things\nof the world to shame the strong.”",
        verse_size=40, verse_ls=56, verse_ref='1 CORINTHIANS 1:27',
        compact="NO LOGIC  ·  ANOTHER ANGLE  ·  IT WORKS",
        r1a="THE BRIDGE DIDN'T CONNECT. THE STAIRS DIDN'T MAKE SENSE.", r1b="GOD CHOSE THE FOOLISH THINGS. THEY SHAME THE WISE.", r1c="SOUND FAMILIAR?",
        gospel=["The world calls it foolish. God chose it.", "The weak things shame the strong.", "God's wisdom is not my logic.",
                "Jesus looked weak on the cross,", "and rose again, so I can trust what looks foolish."],
        gospel_hl=(0, 1, 3),
        question="WHAT LOOKED FOOLISH TO YOU UNTIL IT WORKED?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='c01', min_dur=2.3, head="THIS PUZZLE HAS ABSOLUTELY NO LOGIC.", hl=(4, 5), head_size=60,
                 card=("ROOM 01 · THE GAP", "A DOOR · A GAP · NO LOGIC", "NO LOGIC", RED),
                 stamp=("NO LOGIC.", RED, 1.0), punch="THIS PUZZLE HAS NO LOGIC.",
                 strip=("ROOM 01 / 15", "NO LOGIC"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 530, 1000)),
                        _clip('dimension', (92, 120), (960, 540, 1300))]),
            dict(vo='c02', min_dur=3.9, head="THE BRIDGE DOESN'T CONNECT.", hl=(1, 3), head_size=64,
                 card=("ROOM 01 · THE GAP", "THE BRIDGE DOESN'T CONNECT", "NO BRIDGE", ORANGE),
                 stamp=("NO BRIDGE.", ORANGE, 1.0), punch="THE BRIDGE DOESN'T CONNECT.",
                 strip=("ROOM 01 · THE GAP", "NO BRIDGE"),
                 clips=[_clip('dimension', (44, 60), (960, 560, 1200)), _clip('dimension', (60, 76), (960, 560, 1200))]),
            dict(vo='c03', min_dur=4.0, head="THE STAIRS DON'T MAKE SENSE.", hl=(1, 3, 4), head_size=64,
                 card=("THE ROOM", "THE STAIRS DON'T MAKE SENSE", "IMPOSSIBLE", INK),
                 stamp=("IMPOSSIBLE.", ORANGE, 1.0), punch="THE STAIRS DON'T MAKE SENSE.",
                 strip=("ROOM 01 · THE GAP", "STAIRS"),
                 clips=[_clip('dimension', (176, 208), (960, 560, 1450)), _clip('dimension', (420, 462), (960, 540, 1300))]),
            dict(vo='c04', min_dur=4.8, head="EXCEPT... IT ACTUALLY DOES.", hl=(1, 2, 3), head_size=76,
                 card=("ROOM 13–14 / 15", "LOOK FROM ANOTHER ANGLE", "IT WORKS", TEAL),
                 stamp=("IT WORKS.", MINT, 1.2), punch="EXCEPT... IT ACTUALLY DOES.",
                 strip=("ROOM 13–14 / 15", "IT WORKS"),
                 clips=[_clip('dimension', (1472, 1477), (960, 540, 1400)), _clip('dimension', (1499, 1512), (960, 540, 1500)),
                        _clip('dimension', (1748, 1766), (960, 540, 1400)), _clip('dimension', (1770, 1816), (960, 540, 1500))]),
            dict(vo='c05', min_dur=4.4, head="WRONG DIMENSION. CAN YOU UNDERSTAND IT?", hl=(0, 1), head_size=62,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "UNDERSTAND IT?", TEAL),
                 stamp=("15 / 15", TEAL, 1.6), punch="CAN YOU UNDERSTAND IT?",
                 strip=("ROOMS DONE", "15 / 15"),
                 clips=[_clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'whoosh', 0.8, 0.26), (2, 'click', 0.2, 0.3),
                  (2, 'click', 1.1, 0.3), (3, 'warp', 0.25, 0.34), (3, 'chime', 1.4, 0.26),
                  (4, 'fanfare', 1.8, 0.3)],
    ),
    'satisfy': dict(
        game='WRONG DIMENSION', style='satisfy',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'satisfy'),
        out=os.path.join(ROOT, 'the-satisfying-solution-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='SATISFYING PAYOFF', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='eye',
        verse="“So we fix our eyes not on what is seen,\nbut on what is unseen, since what is seen is\ntemporary, but what is unseen is eternal.”",
        verse_size=38, verse_ls=52, verse_ref='2 CORINTHIANS 4:18',
        compact="IMPOSSIBLE  ·  ANOTHER ANGLE  ·  OBVIOUS",
        r1a="IMPOSSIBLE BECAME OBVIOUS FROM ONE NEW ANGLE.", r1b="FIX YOUR EYES ON WHAT IS UNSEEN. IT LASTS.", r1c="SOUND FAMILIAR?",
        gospel=["What is seen is temporary.", "What is unseen is eternal.", "I looked from a different angle and saw it.",
                "Jesus went to the cross for me,", "and rose again, so I fix my eyes on him."],
        gospel_hl=(0, 1, 3),
        question="WHAT DID YOU ONLY SEE ONCE YOU LOOKED FROM A DIFFERENT ANGLE?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='d01', min_dur=2.9, head="WATCH THIS PUZZLE GO FROM IMPOSSIBLE...", hl=(4, 5), head_size=60,
                 card=("ROOM 01 · THE GAP", "IMPOSSIBLE?", "WATCH THIS", RED),
                 stamp=("IMPOSSIBLE.", RED, 1.0), punch="IMPOSSIBLE...",
                 strip=("ROOM 01 / 15", "IMPOSSIBLE"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 530, 1000)),
                        _clip('dimension', (92, 120), (960, 540, 1300))]),
            dict(vo='d02', min_dur=4.0, head="...TO COMPLETELY OBVIOUS.", hl=(1, 2), head_size=84,
                 card=("THE ROOM", "THE BRIDGE DOESN'T CONNECT", "IT SHIFTS", ORANGE),
                 stamp=("IT SHIFTS.", ORANGE, 1.0), punch="...TO COMPLETELY OBVIOUS.",
                 strip=("ROOM 01 · THE GAP", "IT SHIFTS"),
                 clips=[_clip('dimension', (60, 92), (960, 540, 1400)), _clip('dimension', (176, 208), (960, 560, 1450)),
                        _clip('dimension', (420, 462), (960, 540, 1300))]),
            dict(vo='d03', min_dur=4.9, head="THAT WAS WAY TOO SATISFYING.", hl=(2, 3, 4), head_size=76,
                 card=("ROOM 13–15 / 15", "IT WAS THERE ALL ALONG", "SO SATISFYING", TEAL),
                 stamp=("SO GOOD.", MINT, 1.2), punch="THAT WAS WAY TOO SATISFYING.",
                 strip=("ROOM 13–15 / 15", "SO SATISFYING"),
                 clips=[_clip('dimension', (1770, 1816), (960, 540, 1500)), _clip('dimension', (1864, 1896), (960, 540, 1450)),
                        _clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2000), (960, 560, 1250))]),
            dict(vo='d04', min_dur=3.8, head="WRONG DIMENSION. MORE PUZZLES AWAIT.", hl=(0, 1), head_size=64,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "MORE PUZZLES AWAIT", TEAL),
                 stamp=("15 / 15", TEAL, 1.5), punch="MORE PUZZLES AWAIT.",
                 strip=("ROOMS DONE", "15 / 15"),
                 clips=[_clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'whoosh', 0.2, 0.3), (1, 'click', 0.5, 0.3), (1, 'click', 1.2, 0.3),
                  (1, 'click', 1.9, 0.3), (2, 'chime', 0.5, 0.3), (2, 'fanfare', 1.4, 0.24), (3, 'fanfare', 1.7, 0.3)],
    ),
    'reality': dict(
        game='WRONG DIMENSION', style='reality',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'reality'),
        out=os.path.join(ROOT, 'reality-is-a-suggestion-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='CINEMATIC · PUZZLE', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='eye',
        verse="“And Elisha prayed, ‘Open his eyes, Lord,\nso that he may see.’ Then the Lord opened\nthe servant’s eyes, and he looked and saw\nthe hills full of horses and chariots of fire\nall around Elisha.”",
        verse_size=34, verse_ls=48, verse_ref='2 KINGS 6:17',
        compact="WHAT IF?  ·  LOOK AGAIN  ·  EYES OPEN",
        r1a="THE WALLS DIDN'T CONNECT. THEN I LOOKED AGAIN.", r1b="GOD OPENED MY EYES, AND I SAW THE WAY.", r1c="SOUND FAMILIAR?",
        gospel=["I could not see the way out.", "Then God opened my eyes,", "and I saw what was always there.",
                "Jesus gave his life on the cross", "and rose again, so my eyes are open to him."],
        gospel_hl=(0, 1, 3),
        question="WHAT CAN YOU ONLY SEE ONCE YOUR EYES ARE OPENED?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='e01', min_dur=3.8, head="WHAT IF REALITY WAS JUST A SUGGESTION?", hl=(4, 5, 6), head_size=60,
                 card=("ROOM 01 · THE GAP", "A DOOR · A GAP · A QUESTION", "WHAT IF?", RED),
                 stamp=("WHAT IF?", RED, 1.6), punch="WHAT IF REALITY WAS A SUGGESTION?",
                 strip=("ROOM 01 / 15", "WHAT IF?"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 530, 1000)),
                        _clip('dimension', (92, 120), (960, 540, 1300))]),
            dict(vo='e02', min_dur=5.0, head="WHAT IF THE WALLS COULD CONNECT?", hl=(3, 4, 5), head_size=62,
                 card=("THE ROOM", "THE WALLS COULD CONNECT", "WHAT IF?", ORANGE),
                 stamp=("CONNECT.", ORANGE, 2.0), punch="WHAT IF THE WALLS COULD CONNECT?",
                 strip=("THE ROOM", "CONNECT"),
                 clips=[_clip('dimension', (420, 462), (960, 540, 1300)), _clip('dimension', (1472, 1477), (960, 540, 1400)),
                        _clip('dimension', (1499, 1512), (960, 540, 1500))]),
            dict(vo='e03', min_dur=5.0, head="WHAT IF THE IMPOSSIBLE WAS JUST A DIFFERENT PERSPECTIVE?", hl=(7, 8), head_size=54,
                 card=("ROOM 13–14 / 15", "THE WALL IS THE FLOOR", "PERSPECTIVE", TEAL),
                 stamp=("PERSPECTIVE.", TEAL, 2.0), punch="JUST A DIFFERENT PERSPECTIVE.",
                 strip=("ROOM 13–14 / 15", "PERSPECTIVE"),
                 clips=[_clip('dimension', (1499, 1512), (960, 540, 1500)), _clip('dimension', (1748, 1766), (960, 540, 1400)),
                        _clip('dimension', (1770, 1816), (960, 540, 1500)), _clip('dimension', (1864, 1896), (960, 540, 1450))]),
            dict(vo='e04', min_dur=5.8, head="EXPLORE A WORLD WHERE YOUR EYES CAN'T ALWAYS BE TRUSTED.", hl=(5, 9), head_size=54,
                 card=("ROOM 01 → 15", "FIFTEEN ROOMS · ONE WAY OUT", "EXPLORE THE WORLD", MINT),
                 stamp=("EXPLORE.", MINT, 2.4), punch="YOUR EYES CAN'T ALWAYS BE TRUSTED.",
                 strip=("ROOM 01 → 15", "EXPLORE"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 530, 1000)),
                        _clip('dimension', (60, 76), (960, 540, 1200)), _clip('dimension', (176, 208), (960, 560, 1450)),
                        _clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2000), (960, 560, 1250)),
                        _clip('dimension', (2000, 2030), (960, 560, 1250))]),
            dict(vo='e05', min_dur=4.8, head="WRONG DIMENSION. SEE THINGS DIFFERENTLY.", hl=(0, 1), head_size=64,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "SEE THINGS DIFFERENTLY", TEAL),
                 stamp=("15 / 15", TEAL, 1.6), punch="SEE THINGS DIFFERENTLY.",
                 strip=("ROOMS DONE", "15 / 15"),
                 clips=[_clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(0, 'whoosh', 0.4, 0.28), (0, 'chime', 1.8, 0.22), (1, 'whoosh', 1.0, 0.28),
                  (2, 'whoosh', 1.2, 0.28), (2, 'chime', 2.2, 0.24), (3, 'whoosh', 0.3, 0.3),
                  (3, 'heartbeat', 1.0, 0.32), (3, 'fanfare', 4.2, 0.26), (4, 'fanfare', 1.8, 0.3)],
    ),
    'trailer3': dict(
        game='WRONG DIMENSION', style='trailer3',
        frames_dir=GAME_FRAMES['dimension'][0], max_frame=GAME_FRAMES['dimension'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'trailer3'),
        out=os.path.join(ROOT, 'wrong-dimension-trailer-ad-short.mp4'),
        bg=D.make_bg_draft, bg_rev=D.make_bg_reveal,
        ink=(26, 22, 54), cream=(251, 241, 218), accent=(255, 210, 92), hl_dark=(68, 60, 124),
        footer_bg=(20, 18, 44), footer_link=CREAM,
        url='https://arcade-vault-rzi4mf.freebuff.site/games/wrong-dimension/',
        hdr_sub='OFFICIAL TRAILER', hdr_l_bg=(254, 246, 228), hdr_l_fg=INK, hdr_r_bg=(255, 210, 92), hdr_r_fg=INK,
        rev_hdr_bg=(254, 246, 228), rev_hdr_fg=INK,
        strip_paper=(244, 234, 212), strip_hi=RED,
        doodle='mirror',
        verse="“For now we see only a reflection as in a mirror;\nthen we shall see face to face. Now I know in part;\nthen I shall know fully, even as I am fully known.”",
        verse_size=34, verse_ls=48, verse_ref='1 CORINTHIANS 13:12',
        compact="A MYSTERY  ·  A PERSPECTIVE  ·  A PATH",
        r1a="YOU THINK YOU KNOW HOW THINGS CONNECT.", r1b="NOW WE SEE A REFLECTION. THEN, FACE TO FACE.", r1c="SOUND FAMILIAR?",
        gospel=["I only see a reflection of what is true.", "One day I will see God face to face.", "Now I know in part. Then I will know fully.",
                "Jesus gave his life on the cross", "and rose again, so I can see him clearly."],
        gospel_hl=(0, 1, 3),
        question="WHAT DO YOU THINK YOU ARE SEEING WRONG RIGHT NOW?",
        end_name="WRONG DIMENSION", end_name_size=78,
        end_bg=(20, 18, 44), end_name_col=(255, 210, 92),
        beats=[
            dict(vo='f01', min_dur=4.8, head="YOU THINK YOU UNDERSTAND THE WORLD.", hl=(3, 4, 5), head_size=60,
                 card=("ROOM 01 · THE GAP", "A DOOR · A GAP · NO WAY ACROSS", "YOU THINK YOU KNOW", RED),
                 stamp=("YOU THINK.", RED, 1.8), punch="YOU THINK YOU UNDERSTAND THE WORLD.",
                 strip=("ROOM 01 / 15", "THE WORLD"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 530, 1000)),
                        _clip('dimension', (92, 120), (960, 540, 1300)), _clip('dimension', (176, 208), (960, 560, 1450))]),
            dict(vo='f02', min_dur=4.8, head="YOU THINK YOU KNOW HOW THINGS CONNECT.", hl=(5, 6), head_size=60,
                 card=("THE ROOM", "THE STAIRS DON'T MAKE SENSE", "THINGS CONNECT?", ORANGE),
                 stamp=("CONNECT?", ORANGE, 1.8), punch="HOW THINGS CONNECT.",
                 strip=("THE ROOM", "CONNECT"),
                 clips=[_clip('dimension', (176, 208), (960, 560, 1450)), _clip('dimension', (420, 462), (960, 540, 1300)),
                        _clip('dimension', (1472, 1477), (960, 540, 1400)), _clip('dimension', (1499, 1512), (960, 540, 1500))]),
            dict(vo='f03', min_dur=5.8, head="BUT WHAT HAPPENS WHEN REALITY STOPS FOLLOWING THE RULES?", hl=(5, 6, 7, 8), head_size=54,
                 card=("WRONG DIMENSION", "REALITY STOPS FOLLOWING THE RULES", "WHAT HAPPENS?", RED),
                 stamp=("NO RULES.", RED, 2.4), punch="REALITY STOPS FOLLOWING THE RULES.",
                 strip=("WRONG DIMENSION", "NO RULES"),
                 clips=[_clip('dimension', (60, 92), (960, 540, 1400)), _clip('dimension', (92, 120), (960, 540, 1300)),
                        _clip('dimension', (1499, 1512), (960, 540, 1500)), _clip('dimension', (1748, 1766), (960, 540, 1400)),
                        _clip('dimension', (1770, 1816), (960, 540, 1500))]),
            dict(vo='f04', min_dur=5.8, head="EVERY ROOM IS A MYSTERY. EVERY PERSPECTIVE IS A POSSIBILITY.", hl=(6, 9), head_size=52,
                 card=("ROOM 13–15 / 15", "THE WALL IS THE FLOOR", "A POSSIBILITY", TEAL),
                 stamp=("POSSIBILITY.", TEAL, 2.3), punch="EVERY PERSPECTIVE IS A POSSIBILITY.",
                 strip=("ROOM 13–15 / 15", "MYSTERY"),
                 clips=[_clip('dimension', (1472, 1477), (960, 540, 1400)), _clip('dimension', (1748, 1766), (960, 540, 1400)),
                        _clip('dimension', (1770, 1816), (960, 540, 1500)), _clip('dimension', (1864, 1896), (960, 540, 1450)),
                        _clip('dimension', (1902, 1926), (960, 540, 1450))]),
            dict(vo='f05', min_dur=4.8, head="FIND THE PATH. SOLVE THE IMPOSSIBLE.", hl=(3, 4, 5), head_size=68,
                 card=("ROOM 01 → 15", "FIFTEEN ROOMS · ONE PATH", "SOLVE IT", MINT),
                 stamp=("SOLVE IT.", MINT, 1.8), punch="FIND THE PATH. SOLVE THE IMPOSSIBLE.",
                 strip=("ROOM 01 → 15", "SOLVE IT"),
                 clips=[_clip('dimension', (24, 44), (960, 540, 1300), crop2=(960, 530, 1000)),
                        _clip('dimension', (176, 208), (960, 560, 1450)), _clip('dimension', (1864, 1896), (960, 540, 1450)),
                        _clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2000), (960, 560, 1250)),
                        _clip('dimension', (2000, 2030), (960, 560, 1250))]),
            dict(vo='f06', min_dur=3.8, head="WRONG DIMENSION. FROM BLITZ STUDIOS.", hl=(0, 1, 3, 4), head_size=60,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "FROM BLITZ STUDIOS", TEAL),
                 stamp=("15 / 15", TEAL, 1.4), punch="FROM BLITZ STUDIOS.",
                 strip=("BLITZ ARCADE", "FROM BLITZ STUDIOS"),
                 clips=[_clip('dimension', (1902, 1926), (960, 540, 1450)), _clip('dimension', (1968, 2030), (960, 560, 1250))]),
        ],
        beat_sfx=[(0, 'whoosh', 0.4, 0.28), (0, 'heartbeat', 1.0, 0.3), (1, 'whoosh', 1.0, 0.26),
                  (2, 'whoosh', 0.2, 0.3), (2, 'heartbeat', 1.2, 0.32), (3, 'whoosh', 0.3, 0.3),
                  (3, 'chime', 1.2, 0.24), (4, 'fanfare', 1.4, 0.26), (4, 'fanfare', 3.0, 0.24),
                  (5, 'fanfare', 1.6, 0.3)],
    ),
    'gohome': dict(
        game='THE LAST CUSTOMER', style='gohome',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'gohome'),
        out=os.path.join(ROOT, 'i-should-have-gone-home-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/',
        hdr_sub='STORY · SUSPENSE', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='clock',
        verse="“You have searched me, Lord, and you know me.\nYou know when I sit and when I rise;\nyou perceive my thoughts from afar.”",
        verse_size=40, verse_ls=56, verse_ref='PSALM 139:1-2',
        compact="LATE  ·  EMPTY STORE  ·  NOT ALONE",
        r1a="LATE NIGHT. EMPTY STORE. THEN SOMEONE CAME IN.", r1b="GOD KNOWS ME. I AM NEVER ALONE.", r1c="SOUND FAMILIAR?",
        gospel=["I thought nobody saw me.", "God knows when I sit and when I rise.", "He perceives my thoughts from afar.",
                "Jesus gave his life on the cross", "and rose again, so I am never alone."],
        gospel_hl=(0, 1, 3),
        question="WHO REALLY KNOWS YOU?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='g01', min_dur=2.9, head="I SHOULD HAVE GONE HOME.", hl=(3, 4), head_size=74,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "SHOULD HAVE GONE HOME", RED),
                 stamp=("TOO LATE.", RED, 1.2), punch="I SHOULD HAVE GONE HOME.",
                 strip=("THE LAST CUSTOMER", "GO HOME"),
                 clips=[_clip('customer', (30, 48), (960, 520, 1640)), _clip('customer', (80, 100), (960, 520, 1640))]),
            dict(vo='g02', min_dur=3.9, head="IT WAS LATE. THE STORE WAS EMPTY.", hl=(3, 6), head_size=62,
                 card=("3:17 AM", "THE CLOCK · THE TILL · THE RAIN", "EMPTY", INK),
                 stamp=("3:17", RED, 1.4), punch="LATE. EMPTY. RAINING.",
                 strip=("3:17 AM", "EMPTY STORE"),
                 clips=[_clip('customer', (46, 70), (960, 480, 1640)), _clip('customer', (132, 160), (960, 480, 1740)),
                        _clip('customer', (506, 524), (960, 540, 1680))]),
            dict(vo='g03', min_dur=4.9, head="THEN SOMEONE CAME IN.", hl=(2, 3), head_size=78,
                 card=("THE DOOR", "THE BELL RINGS", "SOMEONE CAME IN", RED),
                 stamp=("SOMEONE.", RED, 2.0), punch="THEN SOMEONE CAME IN.",
                 strip=("THE DOOR", "SOMEONE CAME IN"),
                 clips=[_clip('customer', (420, 444), (780, 560, 1300)), _clip('customer', (362, 396), (960, 540, 1680)),
                        _clip('customer', (700, 720), (760, 640, 1560))]),
            dict(vo='g04', min_dur=4.9, head="THEY KNEW SOMETHING ABOUT ME.", hl=(1, 4), head_size=64,
                 card=("THE COUNTER", "THEY KNEW THINGS THEY SHOULDN'T", "THEY KNEW ME", INK),
                 stamp=("THEY KNEW.", ORANGE, 2.0), punch="THEY KNEW SOMETHING ABOUT ME.",
                 strip=("THE COUNTER", "THEY KNEW ME"),
                 clips=[_clip('customer', (500, 530), (960, 540, 1680)), _clip('customer', (584, 600), (740, 630, 1560)),
                        _clip('customer', (643, 656), (640, 690, 1560))]),
            dict(vo='g05', min_dur=4.9, head="AND I REALIZED I WASN'T ALONE.", hl=(4, 5), head_size=64,
                 card=("THE GLASS", "SOMEONE WAS WAITING OUTSIDE", "I WASN'T ALONE", RED),
                 stamp=("NOT ALONE.", RED, 2.0), punch="I REALIZED I WASN'T ALONE.",
                 strip=("THE GLASS", "NOT ALONE"),
                 clips=[_clip('customer', (2748, 2768), (1120, 470, 1500)), _clip('customer', (2755, 2772), (780, 500, 1560)),
                        _clip('customer', (2934, 2952), (700, 640, 1560)), _clip('customer', (2998, 3012), (760, 560, 1620))]),
            dict(vo='g06', min_dur=3.6, head="THE LAST CUSTOMER.", hl=(1, 2), head_size=88,
                 card=("THE LAST CUSTOMER", "SIX NIGHTS · ONE DOOR", "WHO'S NEXT?", TEAL),
                 stamp=("3:17", TEAL, 1.2), punch="THE LAST CUSTOMER.",
                 strip=("THE LAST CUSTOMER", "CLOCK IN"),
                 clips=[_clip('customer', (3050, 3070), (960, 540, 1500)), _clip('customer', (3086, 3125), (960, 540, 1500))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (2, 'bell', 0.8, 0.2), (3, 'heartbeat', 0.4, 0.38),
                  (3, 'heartbeat', 2.0, 0.34), (4, 'heartbeat', 0.4, 0.4), (4, 'heartbeat', 2.4, 0.36),
                  (5, 'bell', 1.6, 0.2)],
    ),
    'everycustomer': dict(
        game='THE LAST CUSTOMER', style='everycustomer',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'everycustomer'),
        out=os.path.join(ROOT, 'every-customer-is-different-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/',
        hdr_sub='STORIES · CHOICES', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='checklist',
        verse="“The purposes of a person's heart are deep waters,\nbut one who has insight draws them out.”",
        verse_size=42, verse_ls=58, verse_ref='PROVERBS 20:5',
        compact="A DRINK  ·  A TALK  ·  A SECRET",
        r1a="EVERY CUSTOMER HAS A STORY.", r1b="GOD SEES DEEP WATER IN EVERY HEART.", r1c="SOUND FAMILIAR?",
        gospel=["I judge people too fast.", "God sees deep water in every heart.", "One who has insight draws it out.",
                "Jesus gave his life on the cross", "and rose again, so I can see people like he does."],
        gospel_hl=(0, 1, 3),
        question="WHOSE STORY DID YOU JUDGE TOO FAST?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='h01', min_dur=2.2, head="EVERY CUSTOMER HAS A STORY.", hl=(3, 4), head_size=68,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "EVERY ONE HAS A STORY", TEAL),
                 stamp=("A STORY.", TEAL, 1.0), punch="EVERY CUSTOMER HAS A STORY.",
                 strip=("THE LAST CUSTOMER", "A STORY"),
                 clips=[_clip('customer', (2, 22), (960, 520, 1640)), _clip('customer', (24, 46), (960, 500, 1680))]),
            dict(vo='h02', min_dur=3.9, head="SOME JUST WANT SOMETHING TO DRINK.", hl=(3, 4, 5), head_size=60,
                 card=("CUSTOMER 01", "A DRINK", "THAT'S ALL", TEAL),
                 stamp=("A DRINK.", TEAL, 1.8), punch="SOME WANT SOMETHING TO DRINK.",
                 strip=("CUSTOMER 01", "A DRINK"),
                 clips=[_clip('customer', (420, 444), (780, 560, 1300)), _clip('customer', (362, 396), (960, 540, 1680)),
                        _clip('customer', (440, 462), (800, 560, 1300))]),
            dict(vo='h03', min_dur=3.9, head="SOME WANT TO TALK.", hl=(2, 3), head_size=84,
                 card=("CUSTOMER 02", "SOME WANT TO TALK", "A CONVERSATION", INK),
                 stamp=("TALK.", ORANGE, 1.8), punch="SOME WANT TO TALK.",
                 strip=("CUSTOMER 02", "TALK"),
                 clips=[_clip('customer', (500, 524), (960, 540, 1680)), _clip('customer', (584, 600), (740, 630, 1560)),
                        _clip('customer', (643, 656), (640, 690, 1560))]),
            dict(vo='h04', min_dur=4.9, head="AND SOME KNOW THINGS THEY SHOULDN'T.", hl=(2, 3), head_size=58,
                 card=("THE GLASS", "SOME KNOW THINGS THEY SHOULDN'T", "THEY KNOW", RED),
                 stamp=("THEY KNOW.", RED, 2.2), punch="SOME KNOW THINGS THEY SHOULDN'T.",
                 strip=("THE GLASS", "THEY KNOW"),
                 clips=[_clip('customer', (2748, 2768), (1120, 470, 1500)), _clip('customer', (2755, 2772), (780, 500, 1560)),
                        _clip('customer', (2776, 2794), (700, 640, 1560)), _clip('customer', (2072, 2096), (1200, 440, 1700))]),
            dict(vo='h05', min_dur=4.4, head="THE LAST CUSTOMER. EVERY CHOICE MATTERS.", hl=(3, 4), head_size=64,
                 card=("THE LAST CUSTOMER", "EVERY CUSTOMER · EVERY CHOICE", "EVERY CHOICE MATTERS", TEAL),
                 stamp=("CHOOSE.", TEAL, 1.6), punch="EVERY CHOICE MATTERS.",
                 strip=("THE LAST CUSTOMER", "EVERY CHOICE MATTERS"),
                 clips=[_clip('customer', (2818, 2840), (960, 540, 1680)), _clip('customer', (3050, 3070), (960, 540, 1500)),
                        _clip('customer', (3086, 3125), (960, 540, 1500))]),
        ],
        beat_sfx=[(0, 'bell', 0.8, 0.2), (1, 'click', 0.3, 0.28), (2, 'whoosh', 0.4, 0.26),
                  (3, 'heartbeat', 0.4, 0.34), (4, 'bell', 1.6, 0.2)],
    ),
    'feel': dict(
        game='THE LAST CUSTOMER', style='feel',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'feel'),
        out=os.path.join(ROOT, 'this-game-made-me-feel-something-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/',
        hdr_sub='EMOTIONAL STORY', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='clock',
        verse="“Come to me, all you who are weary and burdened,\nand I will give you rest.”",
        verse_size=42, verse_ls=58, verse_ref='MATTHEW 11:28',
        compact="A STORE  ·  REAL PEOPLE  ·  REST",
        r1a="JUST A GAME ABOUT A STORE. THEN THE PEOPLE.", r1b="JESUS GIVES REST TO THE WEARY.", r1c="SOUND FAMILIAR?",
        gospel=["I carry more than I show.", "God says: come to me when you are weary.", "I will give you rest.",
                "Jesus gave his life on the cross", "and rose again, so I can rest in him."],
        gospel_hl=(0, 1, 3),
        question="WHICH STORY STAYED WITH YOU?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='i01', min_dur=3.0, head="I THOUGHT THIS WAS JUST A GAME ABOUT WORKING IN A STORE.", hl=(6, 7, 8, 9, 10), head_size=54,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "JUST A GAME?", INK),
                 stamp=("JUST A GAME?", ORANGE, 1.4), punch="JUST A GAME ABOUT A STORE.",
                 strip=("THE LAST CUSTOMER", "JUST A GAME?"),
                 clips=[_clip('customer', (46, 70), (960, 480, 1640)), _clip('customer', (80, 100), (960, 520, 1640))]),
            dict(vo='i02', min_dur=4.9, head="THEN I STARTED MEETING THE PEOPLE WHO CAME IN.", hl=(4, 5, 6, 7, 8), head_size=56,
                 card=("THE CUSTOMERS", "THEY ALL COME TO THE COUNTER", "THE PEOPLE", TEAL),
                 stamp=("THE PEOPLE.", TEAL, 2.0), punch="THE PEOPLE WHO CAME IN.",
                 strip=("THE COUNTER", "THE PEOPLE"),
                 clips=[_clip('customer', (40, 60), (800, 560, 1300)), _clip('customer', (64, 88), (800, 560, 1300)),
                        _clip('customer', (136, 160), (800, 560, 1300))]),
            dict(vo='i03', min_dur=5.9, head="SOME WERE FUNNY. SOME WERE STRANGE.", hl=(2, 5, 6), head_size=66,
                 card=("THE STORIES", "PELL · MARLA · THE REGULAR FACES", "FUNNY AND STRANGE", INK),
                 stamp=("STRANGE.", ORANGE, 2.6), punch="SOME WERE FUNNY. SOME WERE STRANGE.",
                 strip=("PELL · MARLA", "FUNNY AND STRANGE"),
                 clips=[_clip('customer', (372, 396), (960, 540, 1680)), _clip('customer', (540, 564), (960, 540, 1680)),
                        _clip('customer', (636, 660), (740, 630, 1560))]),
            dict(vo='i04', min_dur=5.9, head="AND SOME MADE ME STOP AND THINK.", hl=(3, 4, 5, 6), head_size=64,
                 card=("THE GLASS", "SOME STORIES STAY WITH YOU", "STOP AND THINK", TEAL),
                 stamp=("STOP.", TEAL, 2.4), punch="SOME MADE ME STOP AND THINK.",
                 strip=("THE GLASS", "STOP AND THINK"),
                 clips=[_clip('customer', (2748, 2768), (1120, 470, 1500)), _clip('customer', (2755, 2772), (780, 500, 1560)),
                        _clip('customer', (1700, 1720), (1200, 440, 1700)), _clip('customer', (2998, 3012), (760, 560, 1620))]),
            dict(vo='i05', min_dur=4.6, head="THE LAST CUSTOMER. SOME STORIES STAY WITH YOU.", hl=(3, 4), head_size=58,
                 card=("THE LAST CUSTOMER", "SIX NIGHTS · ONE STORE", "SOME STORIES STAY WITH YOU", TEAL),
                 stamp=("STAYS WITH YOU.", TEAL, 1.6), punch="SOME STORIES STAY WITH YOU.",
                 strip=("THE LAST CUSTOMER", "STORIES STAY"),
                 clips=[_clip('customer', (3086, 3125), (960, 540, 1500))]),
        ],
        beat_sfx=[(0, 'bell', 0.8, 0.2), (1, 'whoosh', 0.6, 0.24), (2, 'whoosh', 0.8, 0.24),
                  (2, 'click', 2.4, 0.26), (3, 'heartbeat', 0.6, 0.32), (3, 'chime', 2.2, 0.2),
                  (4, 'bell', 1.5, 0.2)],
    ),
    'stranger': dict(
        game='THE LAST CUSTOMER', style='stranger',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'stranger'),
        out=os.path.join(ROOT, 'the-stranger-outside-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/',
        hdr_sub='HORROR · MYSTERY', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='open',
        verse="“For I was hungry and you gave me something to eat,\nI was thirsty and you gave me something to drink,\nI was a stranger and you invited me in.”",
        verse_size=36, verse_ls=50, verse_ref='MATTHEW 25:35',
        compact="EVERY NIGHT  ·  OUTSIDE  ·  WHY?",
        r1a="SOMEONE OUTSIDE. EVERY NIGHT. NEVER INSIDE.", r1b="JESUS SAYS: I WAS A STRANGER. YOU INVITED ME.", r1c="SOUND FAMILIAR?",
        gospel=["I keep the door closed when I am afraid.", "God says: I was a stranger, and you invited me in.", "Jesus came to me when I was far away.",
                "He gave his life on the cross", "and rose again, so I can open the door."],
        gospel_hl=(0, 1, 3),
        question="WOULD YOU OPEN THE DOOR FOR A STRANGER?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='j01', min_dur=2.0, head="THERE'S SOMEONE OUTSIDE MY STORE.", hl=(1, 3, 4, 5, 6), head_size=60,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "SOMEONE OUTSIDE", RED),
                 stamp=("SOMEONE.", RED, 1.0), punch="THERE'S SOMEONE OUTSIDE MY STORE.",
                 strip=("THE LAST CUSTOMER", "SOMEONE OUTSIDE"),
                 clips=[_clip('customer', (30, 48), (960, 520, 1640))]),
            dict(vo='j02', min_dur=3.9, head="I'VE SEEN THEM EVERY NIGHT.", hl=(2, 4, 5), head_size=70,
                 card=("THE WINDOW", "RAIN ON THE GLASS", "EVERY NIGHT", ORANGE),
                 stamp=("EVERY NIGHT.", ORANGE, 1.4), punch="I'VE SEEN THEM EVERY NIGHT.",
                 strip=("THE WINDOW", "EVERY NIGHT"),
                 clips=[_clip('customer', (46, 70), (960, 480, 1640)), _clip('customer', (112, 136), (960, 480, 1640)),
                        _clip('customer', (148, 172), (960, 480, 1640))]),
            dict(vo='j03', min_dur=4.9, head="BUT THEY NEVER COME INSIDE.", hl=(2, 4, 5), head_size=64,
                 card=("THE GLASS", "SOMEONE IS STANDING AT THE GLASS", "NEVER INSIDE", RED),
                 stamp=("NEVER INSIDE.", RED, 2.2), punch="THEY NEVER COME INSIDE.",
                 strip=("THE GLASS", "NEVER INSIDE"),
                 clips=[_clip('customer', (2748, 2768), (1120, 470, 1500)), _clip('customer', (2755, 2772), (780, 500, 1560)),
                        _clip('customer', (2072, 2096), (1200, 440, 1700))]),
            dict(vo='j04', min_dur=4.9, head="TONIGHT, I DECIDED TO FIND OUT WHY.", hl=(1, 5, 6, 7, 8), head_size=58,
                 card=("THE DOOR", "TONIGHT · THE BELL RINGS", "FIND OUT WHY", RED),
                 stamp=("FIND OUT WHY.", RED, 1.6), punch="I DECIDED TO FIND OUT WHY.",
                 strip=("THE DOOR", "FIND OUT WHY"),
                 clips=[_clip('customer', (1700, 1720), (1200, 440, 1700)), _clip('customer', (2998, 3012), (760, 560, 1620)),
                        _clip('customer', (2934, 2952), (700, 640, 1560))]),
            dict(vo='j05', min_dur=4.0, head="THE LAST CUSTOMER. WOULD YOU OPEN THE DOOR?", hl=(3, 4, 5, 7, 8), head_size=58,
                 card=("THE LAST CUSTOMER", "SIX NIGHTS · ONE DOOR", "WOULD YOU OPEN IT?", TEAL),
                 stamp=("YOUR CHOICE.", TEAL, 1.5), punch="WOULD YOU OPEN THE DOOR?",
                 strip=("THE LAST CUSTOMER", "OPEN THE DOOR?"),
                 clips=[_clip('customer', (3050, 3070), (960, 540, 1500)), _clip('customer', (3086, 3125), (960, 540, 1500))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.34), (1, 'whoosh', 0.4, 0.24), (2, 'heartbeat', 0.4, 0.34),
                  (2, 'click', 0.5, 0.3), (2, 'click', 0.95, 0.26), (2, 'click', 1.4, 0.3), (2, 'click', 1.85, 0.26),
                  (2, 'click', 2.3, 0.3), (2, 'click', 2.75, 0.26), (2, 'click', 3.2, 0.3), (2, 'click', 3.65, 0.26),
                  (3, 'bell', 0.4, 0.34), (3, 'heartbeat', 1.4, 0.34), (4, 'heartbeat', 2.2, 0.34)],
    ),
    'endings': dict(
        game='THE LAST CUSTOMER', style='endings',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'endings'),
        out=os.path.join(ROOT, 'three-endings-one-store-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/',
        hdr_sub='REPLAYABILITY', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='open',
        verse="“In their hearts humans plan their course,\nbut the Lord establishes their steps.”",
        verse_size=42, verse_ls=58, verse_ref='PROVERBS 16:9',
        compact="3 ENDINGS  ·  1 STORE  ·  YOUR STEPS",
        r1a="THREE ENDINGS. EVERY CUSTOMER CHANGES THE STORY.", r1b="GOD ESTABLISHES MY STEPS.", r1c="SOUND FAMILIAR?",
        gospel=["I plan my own road.", "God establishes my steps.", "He writes a better ending than I could.",
                "Jesus gave his life on the cross", "and rose again, so my story ends with him."],
        gospel_hl=(0, 1, 3),
        question="WHICH ENDING WOULD YOU PICK?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='k01', min_dur=2.0, head="THIS LITTLE STORE HAS THREE ENDINGS.", hl=(4, 5), head_size=62,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "THREE ENDINGS", TEAL),
                 stamp=("3 ENDINGS", TEAL, 1.0), punch="THIS LITTLE STORE HAS THREE ENDINGS.",
                 strip=("THE LAST CUSTOMER", "THREE ENDINGS"),
                 clips=[_clip('customer', (2, 22), (960, 520, 1640))]),
            dict(vo='k02', min_dur=4.9, head="EVERY CUSTOMER CHANGES YOUR STORY.", hl=(2, 3, 4), head_size=62,
                 card=("THE CUSTOMERS", "PELL · MARLA · JUNE", "EVERY CHOICE COUNTS", TEAL),
                 stamp=("YOUR STORY.", TEAL, 2.0), punch="EVERY CUSTOMER CHANGES YOUR STORY.",
                 strip=("THE COUNTER", "YOUR STORY"),
                 clips=[_clip('customer', (40, 60), (800, 560, 1300)), _clip('customer', (540, 564), (960, 540, 1680)),
                        _clip('customer', (636, 660), (740, 630, 1560))]),
            dict(vo='k03', min_dur=4.9, head="YOU CAN LEAVE WITH ANSWERS...", hl=(3, 4), head_size=70,
                 card=("ENDING 01 · 02", "THE REGISTER · THE DOOR", "ANSWERS", TEAL),
                 stamp=("ANSWERS.", MINT, 2.4), punch="YOU CAN LEAVE WITH ANSWERS.",
                 strip=("ENDING 01 · 02", "ANSWERS"),
                 clips=[_clip('customer', (720, 740), (960, 520, 1340)), _clip('customer', (2390, 2408), (960, 520, 1340)),
                        _clip('customer', (3040, 3065), (1200, 440, 1700))]),
            dict(vo='k04', min_dur=4.2, head="OR MORE QUESTIONS THAN YOU STARTED WITH.", hl=(1, 2), head_size=56,
                 card=("ENDING 03", "JUNE AT THE GLASS", "MORE QUESTIONS", RED),
                 stamp=("QUESTIONS.", RED, 1.6), punch="MORE QUESTIONS THAN YOU STARTED WITH.",
                 strip=("ENDING 03", "MORE QUESTIONS"),
                 clips=[_clip('customer', (2748, 2768), (1120, 470, 1500)), _clip('customer', (2755, 2772), (780, 500, 1560))]),
            dict(vo='k05', min_dur=4.0, head="THE LAST CUSTOMER. FIND ALL THREE ENDINGS.", hl=(3, 4), head_size=58,
                 card=("THE LAST CUSTOMER", "THREE ENDINGS · ONE STORE", "FIND ALL THREE", TEAL),
                 stamp=("ALL THREE.", TEAL, 1.4), punch="FIND ALL THREE ENDINGS.",
                 strip=("THE LAST CUSTOMER", "FIND ALL THREE"),
                 clips=[_clip('customer', (3050, 3070), (960, 540, 1500)), _clip('customer', (3086, 3125), (960, 540, 1500))]),
        ],
        beat_sfx=[(0, 'bell', 0.7, 0.2), (1, 'whoosh', 0.6, 0.24), (1, 'click', 2.2, 0.28),
                  (2, 'click', 0.2, 0.36), (2, 'click', 1.8, 0.36), (2, 'click', 3.4, 0.36), (2, 'chime', 1.8, 0.22),
                  (3, 'heartbeat', 0.4, 0.34), (3, 'heartbeat', 2.0, 0.3), (4, 'bell', 1.4, 0.2)],
    ),
    'nightshift': dict(
        game='THE LAST CUSTOMER', style='nightshift',
        frames_dir=os.path.join(ROOT, 'capture-customer', 'frames'), max_frame=3153,
        audio_dir=os.path.join(ROOT, 'audio', 'nightshift'),
        out=os.path.join(ROOT, 'the-most-unusual-night-shift-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56), footer_bg=(18, 16, 14),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/',
        hdr_sub='COMEDY · MYSTERY', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='checklist',
        verse="“Whatever you do, work at it with all your heart,\nas working for the Lord, not for human masters.”",
        verse_size=38, verse_ls=52, verse_ref='COLOSSIANS 3:23',
        compact="SIT  ·  SELL  ·  SOLVE A MYSTERY",
        r1a="EASIEST JOB EVER. THEN THE MYSTERY STARTED.", r1b="WORK AT IT WITH ALL YOUR HEART.", r1c="SOUND FAMILIAR?",
        gospel=["I wanted an easy job.", "God says: work at it with all your heart.", "As working for the Lord, not for people.",
                "Jesus worked faithfully to the cross", "and rose again, so I can work for him."],
        gospel_hl=(0, 1, 3),
        question="WHAT IS THE STRANGEST JOB YOU EVER HAD?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='l01', min_dur=2.4, head="I GOT THE EASIEST JOB EVER.", hl=(4, 5, 6), head_size=70,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "EASIEST JOB EVER", TEAL),
                 stamp=("EASIEST JOB", TEAL, 1.1), punch="I GOT THE EASIEST JOB EVER.",
                 strip=("THE LAST CUSTOMER", "EASIEST JOB"),
                 clips=[_clip('customer', (30, 48), (960, 520, 1640))]),
            dict(vo='l02', min_dur=3.9, head="SIT AT A COUNTER.", hl=(2, 3), head_size=92,
                 card=("THE COUNTER", "THE REGISTER · THE SHELVES", "SIT. SELL. REPEAT.", INK),
                 stamp=("SIT.", ORANGE, 1.5), punch="SIT AT A COUNTER.",
                 strip=("THE COUNTER", "SIT"),
                 clips=[_clip('customer', (46, 70), (960, 480, 1640)), _clip('customer', (1260, 1272), (960, 520, 1300))]),
            dict(vo='l03', min_dur=3.9, head="SELL A FEW THINGS.", hl=(1, 3, 4), head_size=82,
                 card=("THE SHELVES", "A FEW THINGS · A FEW DOLLARS", "SELL A FEW THINGS", TEAL),
                 stamp=("SOLD.", TEAL, 1.6), punch="SELL A FEW THINGS.",
                 strip=("THE SHELVES", "SOLD"),
                 clips=[_clip('customer', (80, 100), (960, 520, 1640)), _clip('customer', (112, 136), (960, 480, 1640)),
                        _clip('customer', (372, 396), (960, 540, 1680))]),
            dict(vo='l04', min_dur=4.9, head="AND APPARENTLY SOLVE A MYSTERY THAT MAKES ABSOLUTELY NO SENSE.", hl=(4, 9), head_size=52,
                 card=("THE MYSTERY", "JUNE AT THE GLASS · THE LOCKED DOOR", "NO SENSE AT ALL", RED),
                 stamp=("NO SENSE.", ORANGE, 2.2), punch="A MYSTERY THAT MAKES NO SENSE.",
                 strip=("THE MYSTERY", "NO SENSE"),
                 clips=[_clip('customer', (643, 656), (640, 690, 1560)), _clip('customer', (2748, 2768), (1120, 470, 1500)),
                        _clip('customer', (1700, 1720), (1200, 440, 1700))]),
            dict(vo='l05', min_dur=4.0, head="THE LAST CUSTOMER. BEST WORST JOB EVER.", hl=(3, 4), head_size=62,
                 card=("THE LAST CUSTOMER", "ONE STORE · SIX NIGHTS · THREE ENDINGS", "BEST WORST JOB EVER", TEAL),
                 stamp=("HIRED.", TEAL, 1.4), punch="BEST WORST JOB EVER.",
                 strip=("THE LAST CUSTOMER", "BEST WORST JOB"),
                 clips=[_clip('customer', (3050, 3070), (960, 540, 1500)), _clip('customer', (3086, 3125), (960, 540, 1500))]),
        ],
        beat_sfx=[(0, 'bell', 0.6, 0.2), (1, 'whoosh', 0.4, 0.24), (1, 'click', 1.6, 0.28),
                  (2, 'click', 0.6, 0.28), (2, 'whoosh', 1.8, 0.24), (3, 'heartbeat', 0.5, 0.32),
                  (3, 'click', 2.4, 0.28), (4, 'bell', 1.3, 0.2)],
    ),
    'attend': dict(
        game='THE LAST CUSTOMER', style='attend',
        frames_dir=GAME_FRAMES['customer'][0], max_frame=GAME_FRAMES['customer'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'attend'),
        out=os.path.join(ROOT, 'dont-ignore-this-customer-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=C.make_bg_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(90, 76, 56),
        footer_bg=(18, 16, 14), footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/games/last-customer/',
        hdr_sub='MYSTERY  ·  INTERACTIVE', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(20, 18, 16), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='open',
        verse="“My dear brothers and sisters, take note of this:\nEveryone should be quick to listen, slow to speak\nand slow to become angry.”",
        verse_size=36, verse_ls=50, verse_ref='JAMES 1:19',
        compact="LISTEN  ·  EVERY WORD  ·  A CLUE",
        r1a="I ALMOST IGNORED THIS CUSTOMER.", r1b="GOD SAYS: QUICK TO LISTEN. SLOW TO SPEAK.", r1c="SOUND FAMILIAR?",
        gospel=["I talk too much and listen too little.", "God says: be quick to listen.", "Slow to speak. Slow to become angry.",
                "Jesus listened to the Father all the way to the cross", "and rose again, so I can listen like him."],
        gospel_hl=(0, 1, 3),
        question="WHEN DID LISTENING SAVE YOU FROM A MISTAKE?",
        end_name="THE LAST CUSTOMER", end_name_size=74,
        end_bg=(16, 14, 12), end_name_col=YELLOW,
        beats=[
            dict(vo='n01', min_dur=2.0, head="DON'T IGNORE THIS CUSTOMER.", hl=(2, 3), head_size=66,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "DON'T IGNORE THIS ONE", RED),
                 stamp=("DON'T IGNORE", RED, 0.9), punch="DON'T IGNORE THIS CUSTOMER.",
                 strip=("THE LAST CUSTOMER", "DON'T IGNORE"),
                 clips=[_clip('customer', (64, 88), (800, 560, 1300))]),
            dict(vo='n02', min_dur=3.9, head="LISTEN CAREFULLY TO WHAT THEY SAY.", hl=(0, 4, 5), head_size=64,
                 card=("THE COUNTER", "EVERY WORD MATTERS", "LISTEN CAREFULLY", TEAL),
                 stamp=("LISTEN.", TEAL, 1.4), punch="LISTEN TO WHAT THEY SAY.",
                 strip=("THE COUNTER", "LISTEN"),
                 clips=[_clip('customer', (500, 524), (960, 540, 1680)), _clip('customer', (540, 564), (960, 540, 1680)),
                        _clip('customer', (372, 396), (960, 540, 1680))]),
            dict(vo='n03', min_dur=4.9, head="BECAUSE THERE'S SOMETHING IMPORTANT HIDDEN IN THIS CONVERSATION.", hl=(3, 4, 7), head_size=50,
                 card=("THE CLUE", "SOMETHING IMPORTANT IS HIDDEN", "PAY ATTENTION", TEAL),
                 stamp=("HIDDEN.", TEAL, 2.0), punch="SOMETHING IMPORTANT IS HIDDEN.",
                 strip=("THE CLUE", "HIDDEN"),
                 clips=[_clip('customer', (636, 660), (740, 630, 1560)), _clip('customer', (643, 656), (640, 690, 1560)),
                        _clip('customer', (1700, 1720), (1200, 440, 1700))]),
            dict(vo='n04', min_dur=4.0, head="THE LAST CUSTOMER. PAY ATTENTION.", hl=(3, 4), head_size=64,
                 card=("THE LAST CUSTOMER", "EVERY WORD · EVERY CLUE", "PAY ATTENTION", TEAL),
                 stamp=("PAY ATTENTION", TEAL, 1.3), punch="PAY ATTENTION.",
                 strip=("THE LAST CUSTOMER", "PAY ATTENTION"),
                 clips=[_clip('customer', (3050, 3070), (960, 540, 1500)), _clip('customer', (3086, 3125), (960, 540, 1500))]),
        ],
        beat_sfx=[(0, 'heartbeat', 0.3, 0.3), (1, 'bell', 0.5, 0.2), (2, 'chime', 0.5, 0.3),
                  (2, 'chime', 2.3, 0.26), (3, 'click', 0.4, 0.34), (3, 'bell', 1.4, 0.2)],
    ),
    'studio': dict(
        game='BLITZ STUDIOS', style='studio',
        frames_dir=GAME_FRAMES['customer'][0], max_frame=GAME_FRAMES['customer'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'studio'),
        out=os.path.join(ROOT, 'three-games-three-experiences-ad-short.mp4'),
        bg=C.make_bg_store, bg_rev=make_bg_studio_reveal,
        beat_bgs=[make_bg_studio, V.make_bg_vac, D.make_bg_draft, C.make_bg_store, make_bg_studio, make_bg_studio],
        beat_rain=[None, V.draw_rain, None, C.draw_rain, None, None],
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 80, 62), footer_bg=(14, 14, 20),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/',
        hdr_sub='THREE GAMES  ·  ONE STUDIO', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(16, 15, 22), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='bolt', logo_beat=5, end_logo=True,
        verse="“Taste and see that the Lord is good;\nblessed is the one who takes refuge in him.”",
        verse_size=42, verse_ls=60, verse_ref='PSALM 34:8',
        compact="MYSTERY  ·  HORROR  ·  THE IMPOSSIBLE",
        r1a="THREE GAMES. THREE EXPERIENCES.", r1b="ONE STUDIO BEHIND ALL THREE.", r1c="SOUND FAMILIAR?",
        gospel=["I pick what looks good to me.", "God says: taste and see that I am good.", "Blessed is the one who takes refuge in him.",
                "Jesus gave his life on the cross", "and rose again, so I can taste and see."],
        gospel_hl=(0, 1, 3),
        question="WHICH OF THE THREE WOULD YOU TRY FIRST?",
        end_name="BLITZ STUDIOS", end_name_size=86,
        end_bg=(16, 15, 22), end_name_col=YELLOW,
        beats=[
            dict(vo='m01', min_dur=3.0, head="THREE GAMES. THREE EXPERIENCES.", hl=(0, 1, 2, 3), head_size=68,
                 card=("BLITZ STUDIOS", "THE VACANCY · WRONG DIMENSION · THE LAST CUSTOMER", "THREE EXPERIENCES", TEAL),
                 stamp=("3 GAMES", TEAL, 1.2), punch="THREE GAMES. THREE EXPERIENCES.",
                 strip=("BLITZ STUDIOS", "3 GAMES"),
                 clips=[_clip('dimension', (30, 58), (960, 540, 1600)), _clip('vacancy', (60, 84), (640, 360, 1180)),
                        _clip('customer', (46, 70), (960, 480, 1500)), _clip('dimension', (1499, 1512), (960, 540, 1500)),
                        _clip('vacancy', (1897, 1911), (590, 330, 1000)), _clip('customer', (2748, 2768), (1120, 470, 1500))]),
            dict(vo='m02', min_dur=3.6, head="ONE NIGHT IN A MOTEL WHERE EVERY GUEST IS HIDING SOMETHING.", hl=(6, 7, 9, 10), head_size=50,
                 card=("THE VACANCY", "THE NIGHT DESK · TWELVE GUESTS", "GUEST 12", RED),
                 stamp=("HIDING SOMETHING", RED, 1.8), punch="EVERY GUEST IS HIDING SOMETHING.",
                 strip=("THE VACANCY", "HIDING SOMETHING"),
                 clips=[_clip('vacancy', (60, 84), (640, 360, 1180)), _clip('vacancy', (86, 110), (640, 360, 1100)),
                        _clip('vacancy', (1897, 1911), (590, 330, 1000))]),
            dict(vo='m03', min_dur=3.0, head="ONE ROOM THAT BREAKS EVERY RULE YOU KNOW.", hl=(3, 4, 5, 7), head_size=54,
                 card=("WRONG DIMENSION", "FIFTEEN ROOMS · ONE WAY OUT", "REALITY BREAKS", ORANGE),
                 stamp=("NO RULES", ORANGE, 1.5), punch="EVERY RULE YOU KNOW.",
                 strip=("WRONG DIMENSION", "NO RULES"),
                 clips=[_clip('dimension', (30, 58), (960, 540, 1600)), _clip('dimension', (1478, 1512), (960, 540, 1500)),
                        _clip('dimension', (1864, 1902), (960, 540, 1500))]),
            dict(vo='m04', min_dur=3.2, head="ONE STORE WITH A CUSTOMER WHO KNOWS TOO MUCH.", hl=(6, 7, 8), head_size=54,
                 card=("THE LAST CUSTOMER", "LAST MART · ROUTE 9 · NIGHT SHIFT", "KNOWS TOO MUCH", TEAL),
                 stamp=("TOO MUCH", TEAL, 1.6), punch="A CUSTOMER WHO KNOWS TOO MUCH.",
                 strip=("THE LAST CUSTOMER", "TOO MUCH"),
                 clips=[_clip('customer', (643, 656), (700, 660, 1500)), _clip('customer', (584, 600), (760, 640, 1500)),
                        _clip('customer', (2748, 2768), (1120, 470, 1500))]),
            dict(vo='m05', min_dur=3.4, head="MYSTERY. HORROR. THE IMPOSSIBLE.", hl=(0, 1, 3), head_size=66,
                 card=("THE MOMENTS", "THE DOOR · THE GLASS · THE WALL", "THREE WORLDS", RED),
                 stamp=("3 WORLDS", RED, 1.4), punch="MYSTERY. HORROR. THE IMPOSSIBLE.",
                 strip=("ONE STUDIO", "THREE WORLDS"),
                 clips=[_clip('customer', (3086, 3112), (960, 520, 1340)), _clip('vacancy', (1912, 1926), (640, 360, 1000)),
                        _clip('dimension', (1902, 1966), (960, 540, 1500)), _clip('customer', (2748, 2768), (1120, 470, 1500)),
                        _clip('vacancy', (1898, 1911), (600, 340, 1000))]),
            dict(vo='m06', min_dur=4.4, head="THREE ORIGINAL GAMES FROM BLITZ STUDIOS.", hl=(0, 1, 4, 5), head_size=58,
                 card=("BLITZ STUDIOS", "THREE ORIGINAL GAMES · ONE STUDIO", "PLAY FREE AT ARCADE VAULT", TEAL),
                 stamp=("ORIGINAL", TEAL, 1.8), punch="PLAY FREE AT ARCADE VAULT.",
                 strip=("BLITZ STUDIOS", "PLAY FREE"),
                 clips=[_clip('customer', (3086, 3112), (960, 520, 1340))]),
        ],
        beat_sfx=[(0, 'whoosh', 0.2, 0.3), (1, 'heartbeat', 0.5, 0.3), (1, 'whoosh', 1.5, 0.26),
                  (2, 'warp', 0.3, 0.3), (3, 'bell', 0.5, 0.2), (3, 'click', 1.8, 0.3),
                  (4, 'heartbeat', 1.0, 0.36), (5, 'fanfare', 1.4, 0.3)],
    ),
    'small': dict(
        game='BLITZ STUDIOS', style='studio',
        frames_dir=GAME_FRAMES['customer'][0], max_frame=GAME_FRAMES['customer'][1],
        audio_dir=os.path.join(ROOT, 'audio', 'small'),
        out=os.path.join(ROOT, 'made-by-a-small-studio-ad-short.mp4'),
        bg=make_bg_studio, bg_rev=make_bg_studio_reveal,
        ink=INK, cream=CREAM, accent=YELLOW, hl_dark=(86, 80, 62), footer_bg=(14, 14, 20),
        footer_link=(190, 170, 140),
        url='https://arcade-vault-rzi4mf.freebuff.site/',
        hdr_sub='SMALL STUDIO  ·  THREE GAMES', hdr_l_bg=(20, 18, 16), hdr_l_fg=CREAM, hdr_r_bg=(244, 234, 210), hdr_r_fg=INK,
        rev_hdr_bg=(16, 15, 22), rev_hdr_fg=CREAM,
        strip_paper=(246, 236, 214), strip_hi=RED,
        doodle='bolt', logo_beat=5, end_logo=True,
        verse="“Who dares despise the day of small things,\nfor they will rejoice when they see\nthe plumb line in Zerubbabel's hand.”",
        verse_size=38, verse_ls=52, verse_ref='ZECHARIAH 4:10',
        compact="SMALL STUDIO  ·  STRANGE GAMES  ·  MADE BY HAND",
        r1a="SMALL STUDIO. STRANGE GAMES. MADE BY HAND.", r1b="GOD DOES NOT DESPISE SMALL THINGS.", r1c="SOUND FAMILIAR?",
        gospel=["I think small things do not matter.", "God says: do not despise the day of small things.", "He rejoices to see the plumb line in Zerubbabel's hand.",
                "Jesus gave his life on the cross and rose again,", "so I can build small things for him."],
        gospel_hl=(0, 1, 3),
        question="WHAT SMALL THING ARE YOU BUILDING RIGHT NOW?",
        end_name="BLITZ STUDIOS", end_name_size=86,
        end_bg=(16, 15, 22), end_name_col=YELLOW,
        beats=[
            dict(vo='s01', min_dur=1.9, head="WE ARE A SMALL STUDIO.", hl=(3, 4), head_size=68,
                 card=("BLITZ STUDIOS", "A FEW PEOPLE · THREE GAMES", "A SMALL STUDIO", TEAL),
                 stamp=("SMALL", TEAL, 0.9), punch="WE ARE A SMALL STUDIO.",
                 strip=("BLITZ STUDIOS", "SMALL STUDIO"),
                 clips=[_clip('customer', (46, 70), (960, 480, 1500)), _clip('vacancy', (60, 84), (640, 360, 1180)),
                        _clip('dimension', (1499, 1512), (960, 540, 1500))]),
            dict(vo='s02', min_dur=2.4, head="WE MAKE STRANGE GAMES ON OUR OWN.", hl=(2, 3, 6), head_size=58,
                 card=("ON OUR OWN", "NO PUBLISHER · NO BIG TEAM", "STRANGE GAMES", TEAL),
                 stamp=("ON OUR OWN", TEAL, 1.1), punch="STRANGE GAMES, ON OUR OWN.",
                 strip=("ON OUR OWN", "STRANGE GAMES"),
                 clips=[_clip('dimension', (30, 58), (960, 540, 1600)), _clip('dimension', (1478, 1512), (960, 540, 1500)),
                        _clip('vacancy', (86, 110), (640, 360, 1100))]),
            dict(vo='s03', min_dur=7.6, head="A MOTEL WHERE THE GUESTS ARE NOT WHAT THEY SEEM. A ROOM THAT BREAKS EVERY RULE. A STORE WHERE THE LAST CUSTOMER KNOWS TOO MUCH.", hl=(1, 4, 6, 11, 14, 17, 21, 23), head_size=44,
                 card=("THREE GAMES", "THE VACANCY · WRONG DIMENSION · THE LAST CUSTOMER", "THREE STRANGE PLACES", RED),
                 stamp=("3 GAMES", RED, 3.4), punch="THREE STRANGE PLACES.",
                 strip=("THREE GAMES", "THREE STRANGE PLACES"),
                 clips=[_clip('vacancy', (86, 110), (640, 360, 1100)), _clip('vacancy', (1897, 1911), (590, 330, 1000)),
                        _clip('dimension', (30, 58), (960, 540, 1600)), _clip('dimension', (1478, 1512), (960, 540, 1500)),
                        _clip('customer', (643, 656), (700, 660, 1500)), _clip('customer', (2748, 2768), (1120, 470, 1500))]),
            dict(vo='s04', min_dur=2.6, head="NO BIG TEAM. NO BIG BUDGET.", hl=(1, 4), head_size=64,
                 card=("THE WHOLE STUDIO", "NO BIG TEAM · NO BIG BUDGET", "JUST US", ORANGE),
                 stamp=("NO BIG TEAM", ORANGE, 1.0), punch="NO BIG TEAM. NO BIG BUDGET.",
                 strip=("NO BIG TEAM", "NO BIG BUDGET"),
                 clips=[_clip('vacancy', (10, 38), (640, 400, 760)), _clip('dimension', (1592, 1630), (960, 480, 1700)),
                        _clip('customer', (3050, 3070), (960, 540, 1400))]),
            dict(vo='s05', min_dur=2.8, head="JUST THREE ORIGINAL GAMES WE MADE BY HAND.", hl=(1, 2, 7), head_size=52,
                 card=("MADE BY HAND", "THREE ORIGINAL GAMES", "MADE BY HAND", TEAL),
                 stamp=("BY HAND", TEAL, 1.3), punch="MADE BY HAND.",
                 strip=("THREE GAMES", "MADE BY HAND"),
                 clips=[_clip('customer', (46, 70), (960, 480, 1500)), _clip('vacancy', (60, 84), (640, 360, 1180)),
                        _clip('dimension', (1864, 1902), (960, 540, 1500)), _clip('customer', (584, 600), (760, 640, 1500))]),
            dict(vo='s06', min_dur=2.8, head="BLITZ STUDIOS. PLAY SOMETHING DIFFERENT.", hl=(0, 1, 4), head_size=58,
                 card=("BLITZ STUDIOS", "THREE ORIGINAL GAMES · ONE STUDIO", "PLAY SOMETHING DIFFERENT", TEAL),
                 stamp=("ORIGINAL", TEAL, 1.2), punch="PLAY SOMETHING DIFFERENT.",
                 strip=("BLITZ STUDIOS", "MADE BY HAND"),
                 clips=[_clip('customer', (3086, 3112), (960, 520, 1340))]),
        ],
        beat_sfx=[(0, 'bell', 0.4, 0.2), (1, 'click', 0.8, 0.28), (2, 'whoosh', 0.3, 0.28),
                  (2, 'heartbeat', 2.4, 0.3), (2, 'whoosh', 4.2, 0.28), (2, 'bell', 5.6, 0.2),
                  (3, 'heartbeat', 0.8, 0.3), (4, 'click', 0.6, 0.28), (4, 'chime', 1.5, 0.24),
                  (5, 'fanfare', 1.2, 0.3)],
    ),
}

STATE = {}


def setup(key):
    cfg = ADS[key]
    if key in STATE:
        return STATE[key]
    DUR = json.load(open(os.path.join(cfg['audio_dir'], 'durations.json')))['durations']
    BEATS = cfg['beats']
    t = 0.0
    for b in BEATS:
        b['t0'] = t
        b['dur'] = max(DUR[b['vo']] + b.get('gap', 0.35), b.get('min_dur', 3.45))
        b['t1'] = t + b['dur']
        t = b['t1']
    R1_T = t
    R2_T = R1_T + DUR['r1'] + 0.9
    R3_T = R2_T + DUR['r2'] + 0.55
    TOTAL = max(31.0, R3_T + DUR['r3'] + 1.1)
    NFRAMES = int(round(TOTAL * FPS))
    for b in BEATS:
        clips = b['clips']
        fixed = sum(c.get('dur', 0) for c in clips)
        flex = [c for c in clips if 'dur' not in c]
        rem = b['dur'] - fixed
        for c in flex:
            c['dur'] = rem / len(flex)
        ct = b['t0']
        for c in clips:
            c['start'] = ct
            c['end'] = ct + c['dur']
            c['crop2'] = c.get('crop2', c['crop'])
            ct = c['end']
    S = dict(cfg=cfg, DUR=DUR, BEATS=BEATS, R1_T=R1_T, R2_T=R2_T, R3_T=R3_T, TOTAL=TOTAL, NFRAMES=NFRAMES)
    STATE[key] = S
    return S


# ------------------------------------------------------------------ doodles
def doodle_clock(w=300, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy, r = w / 2, 140, 105
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=CREAM, width=10)
    d.ellipse([cx - r + 18, cy - r + 18, cx + r - 18, cy + r - 18], outline=(120, 100, 80), width=3)
    for i in range(12):
        a = math.radians(i * 30)
        r0 = r - 20 if i % 3 == 0 else r - 14
        d.line([(cx + math.sin(a) * r0, cy - math.cos(a) * r0), (cx + math.sin(a) * (r - 6), cy - math.cos(a) * (r - 6))],
               fill=CREAM, width=6 if i % 3 == 0 else 3)
    # hands: 3:17
    ha = math.radians((3 + 17 / 60.0) * 30)
    ma = math.radians(17 * 6)
    d.line([(cx, cy), (cx + math.sin(ha) * 50, cy - math.cos(ha) * 50)], fill=YELLOW, width=9)
    d.line([(cx, cy), (cx + math.sin(ma) * 78, cy - math.cos(ma) * 78)], fill=CREAM, width=7)
    d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=RED)
    f = font('marker', 52)
    d.text((cx, 286), "3:17", font=f, fill=YELLOW, anchor='mm')
    return layer


def countdown_badge(num, color, seed=0, angle=0.0, size=176):
    pad = 24
    lay = Image.new('RGBA', (size + pad * 2, size + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    cx = cy = size / 2 + pad
    r = size / 2 - 6
    rng = random.Random(seed)
    pts = []
    for i in range(40):
        a = 2 * math.pi * i / 40
        rr = r + rng.uniform(-5, 5)
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    d.polygon(pts, fill=color + (242,))
    d.line(pts + [pts[0]], fill=CREAM + (255,), width=7)
    d.text((cx, cy + 8), num, font=font('anton', int(size * 0.74)), fill=CREAM + (255,), anchor='mm')
    if angle:
        lay = lay.rotate(angle, resample=Image.BICUBIC, expand=True)
    return lay


def doodle_magnifier(w=300, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy, r = 122, 136, 92
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=CREAM, width=12)
    d.ellipse([cx - r + 20, cy - r + 20, cx + r - 20, cy + r - 20], outline=(120, 100, 80), width=4)
    d.arc([cx - r + 34, cy - r + 34, cx + r - 34, cy + r - 34], 200, 265, fill=CREAM, width=8)
    d.line([(cx + 66, cy + 66), (cx + 152, cy + 152)], fill=TEAL, width=24)
    d.line([(cx + 70, cy + 60), (cx + 158, cy + 148)], fill=CREAM, width=5)
    d.text((cx, cy + 4), "?", font=font('marker', 116), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def doodle_bolt(w=300, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = [(178, 22), (86, 172), (148, 172), (112, 306), (222, 138), (158, 138)]
    d.polygon(pts, fill=YELLOW + (255,), outline=CREAM + (255,))
    pts2 = [(int(px * w / 300), int(py * h / 330)) for (px, py) in pts]
    d.line(pts2 + [pts2[0]], fill=CREAM + (255,), width=9)
    for (x0, y0, x1, y1) in [(40, 60, 66, 84), (238, 74, 264, 50), (228, 232, 258, 256), (36, 258, 64, 282)]:
        d.line([(x0, y0), (x1, y1)], fill=CREAM, width=7)
    return layer


def doodle_rules(w=320, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x0, y0, x1, y1 = 62, 26, 258, 300
    d.rounded_rectangle([x0, y0, x1, y1], radius=10, fill=(246, 236, 214, 245), outline=CREAM, width=8)
    d.rectangle([x0 + 30, y0 - 12, x1 - 30, y0 + 20], fill=(70, 62, 52, 255))
    d.text(((x0 + x1) / 2, y0 + 58), "RULES", font=font('marker', 40), fill=INK, anchor='mm')
    for i in range(3):
        yy = y0 + 106 + i * 42
        d.line([(x0 + 24, yy), (x1 - 24, yy)], fill=INK, width=6)
        d.line([(x0 + 28, yy - 8), (x0 + 42, yy + 4), (x0 + 60, yy - 20)], fill=TEAL, width=6)
    d.line([(x0 + 96, y1 - 60), (x1 - 34, y1 - 14)], fill=RED, width=11)
    d.line([(x1 - 34, y1 - 60), (x0 + 96, y1 - 14)], fill=RED, width=11)
    d.text((282, 306), "NO.", font=font('marker', 44), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def doodle_mirror(w=300, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy, rx, ry = 150, 132, 84, 108
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(36, 44, 54, 235), outline=CREAM, width=12)
    d.ellipse([cx - rx + 20, cy - ry + 20, cx + rx - 20, cy + ry - 20], outline=(120, 100, 80), width=4)
    d.arc([cx - rx + 30, cy - ry + 30, cx + rx - 30, cy + ry - 30], 200, 262, fill=CREAM, width=8)
    d.line([(cx - 26, cy - 46), (cx + 10, cy - 6), (cx - 8, cy + 30), (cx + 34, cy + 62)], fill=RED, width=7)
    d.line([(cx + 10, cy - 6), (cx + 44, cy - 26)], fill=RED, width=5)
    d.line([(cx - 8, cy + 30), (cx - 42, cy + 44)], fill=RED, width=5)
    d.rounded_rectangle([cx - 15, cy + ry - 6, cx + 15, cy + ry + 78], radius=10, fill=TEAL, outline=CREAM, width=7)
    d.text((cx + 96, 286), "LIE?", font=font('marker', 44), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def doodle_gavel(w=300, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # sound block
    d.rounded_rectangle([74, 246, 226, 292], radius=12, fill=(150, 96, 52, 255), outline=CREAM, width=7)
    d.line([(96, 258), (204, 258)], fill=(230, 200, 160), width=5)
    # handle and head, tilted
    d.line([(150, 238), (150, 150)], fill=TEAL, width=22)
    d.line([(150, 238), (150, 150)], fill=CREAM, width=5)
    d.polygon([(62, 96), (238, 122), (228, 172), (52, 146)], fill=YELLOW + (255,), outline=CREAM + (255,))
    d.line([(62, 96), (238, 122), (228, 172), (52, 146), (62, 96)], fill=CREAM, width=8)
    d.line([(104, 104), (96, 152)], fill=INK, width=5)
    d.line([(198, 118), (190, 166)], fill=INK, width=5)
    # impact lines
    for (x0, y0, x1, y1) in [(40, 216, 66, 232), (260, 214, 236, 230), (250, 178, 276, 166)]:
        d.line([(x0, y0), (x1, y1)], fill=CREAM, width=7)
    d.text((150, 314), "GUILTY?", font=font('marker', 34), fill=RED, anchor='mm', stroke_width=3, stroke_fill=INK)
    return layer


def doodle_stairs(w=300, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # staircase going up to the right, then flipping over
    pts = [(36, 286), (36, 240), (84, 240), (84, 194), (132, 194), (132, 148), (180, 148), (180, 102), (228, 102)]
    d.line(pts, fill=CREAM, width=12)
    for i, (x, y) in enumerate([(60, 240), (108, 194), (156, 148), (204, 102)]):
        d.line([(x, y), (x, y - 34)], fill=CREAM, width=8)
    # upside-down dashed arrow
    d.line([(246, 60), (246, 150)], fill=YELLOW, width=10)
    d.polygon([(218, 132), (274, 132), (246, 178)], fill=YELLOW + (255,))
    d.arc([40, 40, 250, 140], 200, 350, fill=RED, width=8)
    d.text((150, 310), "UPSIDE DOWN", font=font('marker', 30), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def _star(d, cx, cy, r, fill, outline=CREAM, w=6):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    d.polygon(pts, fill=fill)
    d.line(pts + [pts[0]], fill=outline, width=w)


def doodle_worst(w=320, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle([26, 46, 294, 206], radius=14, fill=(246, 236, 214, 245), outline=CREAM, width=8)
    for i in range(5):
        cx = 56 + i * 52
        if i == 0:
            _star(d, cx, 112, 24, YELLOW + (255,))
        else:
            _star(d, cx, 112, 24, (60, 56, 50, 255))
            d.line([(cx - 16, 96), (cx + 16, 128)], fill=RED, width=8)
            d.line([(cx + 16, 96), (cx - 16, 128)], fill=RED, width=8)
    d.text((160, 176), "ONE STAR", font=font('marker', 40), fill=RED, anchor='mm')
    d.text((160, 256), "ABSOLUTELY NOT.", font=font('marker', 30), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    d.line([(44, 292), (276, 292)], fill=CREAM, width=6)
    return layer


def doodle_think(w=300, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy, r = 150, 150, 74
    for ang in range(-150, 151, 30):
        a = math.radians(ang)
        d.line([(cx + math.cos(a) * (r + 22), cy - 14 + math.sin(a) * (r + 22)),
                (cx + math.cos(a) * (r + 44), cy - 14 + math.sin(a) * (r + 44))], fill=CREAM, width=8)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 211, 61, 235), outline=CREAM, width=10)
    d.line([(cx - 24, cy - 20), (cx - 8, cy + 4), (cx - 26, cy + 26)], fill=INK, width=7)
    d.line([(cx + 24, cy - 20), (cx + 8, cy + 4), (cx + 26, cy + 26)], fill=INK, width=7)
    d.rounded_rectangle([cx - 26, cy + r - 6, cx + 26, cy + r + 54], radius=10, fill=(120, 100, 80, 255), outline=CREAM, width=8)
    d.text((cx, 310), "THINK AGAIN", font=font('marker', 32), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def doodle_checklist(w=320, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x0, y0, x1, y1 = 62, 32, 260, 288
    d.rounded_rectangle([x0, y0, x1, y1], radius=12, fill=(246, 236, 214, 240), outline=CREAM, width=8)
    for i in range(4):
        yy = y0 + 38 + i * 54
        d.rectangle([x0 + 20, yy, x0 + 50, yy + 30], outline=INK, width=6)
        d.line([(x0 + 72, yy + 15), (x1 - 20, yy + 15)], fill=INK, width=7)
        if i < 3:
            d.line([(x0 + 24, yy + 16), (x0 + 34, yy + 28), (x0 + 52, yy + 1)], fill=RED, width=8)
    d.text((272, 306), "100", font=font('marker', 44), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def doodle_key(w=320, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # motel key ring and tag
    d.ellipse([40, 46, 116, 122], outline=CREAM, width=12)
    d.ellipse([40, 46, 116, 122], outline=(120, 100, 80), width=4)
    d.line([(116, 84), (176, 84)], fill=CREAM, width=12)
    d.rounded_rectangle([170, 40, 292, 128], radius=12, fill=(246, 236, 214, 245), outline=CREAM, width=8)
    d.text((231, 84), "ROOM 7", font=font('marker', 34), fill=INK, anchor='mm')
    # key blade
    d.line([(84, 122), (84, 250)], fill=YELLOW, width=18)
    d.line([(84, 122), (84, 250)], fill=CREAM, width=5)
    d.rectangle([84, 200, 136, 220], fill=YELLOW + (255,), outline=CREAM + (255,), width=5)
    d.rectangle([84, 232, 126, 250], fill=YELLOW + (255,), outline=CREAM + (255,), width=5)
    d.text((160, 286), "ONE NIGHT", font=font('marker', 40), fill=YELLOW, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def doodle_open(w=320, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # door frame and a door standing open on a dark room
    d.rectangle([74, 34, 246, 286], fill=(14, 12, 16, 245), outline=CREAM, width=10)
    # dark figure in the doorway
    d.ellipse([138, 92, 182, 136], fill=(60, 52, 48, 255), outline=(120, 100, 80), width=4)
    d.rounded_rectangle([120, 138, 200, 286], radius=18, fill=(60, 52, 48, 255), outline=(120, 100, 80), width=4)
    d.ellipse([148, 108, 158, 118], fill=RED + (255,))
    d.ellipse([164, 108, 174, 118], fill=RED + (255,))
    # open door leaf swung to the left
    d.polygon([(74, 34), (30, 62), (30, 258), (74, 286)], fill=(150, 96, 52, 255), outline=CREAM + (255,))
    d.line([(74, 34), (30, 62), (30, 258), (74, 286)], fill=CREAM, width=8)
    d.ellipse([44, 156, 58, 170], fill=YELLOW + (255,))
    d.text((160, 312), "LET IN?", font=font('marker', 40), fill=RED, anchor='mm', stroke_width=4, stroke_fill=INK)
    return layer


def doodle_sign(w=320, h=330):
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    # post
    d.line([(160, 190), (160, 306)], fill=(120, 100, 80), width=16)
    d.line([(160, 190), (160, 306)], fill=CREAM, width=5)
    # sign board
    d.rounded_rectangle([30, 34, 290, 190], radius=16, fill=(20, 18, 16, 245), outline=CREAM, width=9)
    d.rounded_rectangle([44, 48, 276, 176], radius=10, outline=YELLOW, width=5)
    d.text((160, 86), "THE", font=font('marker', 34), fill=CREAM, anchor='mm')
    d.text((160, 130), "VACANCY", font=font('anton', 54), fill=YELLOW, anchor='mm')
    # little bulbs
    for i in range(7):
        bx = 52 + i * 36
        d.ellipse([bx - 6, 160, bx + 6, 172], fill=(RED if i % 2 else TEAL) + (255,))
    # arrow and note
    d.line([(40, 232), (96, 232)], fill=YELLOW, width=9)
    d.polygon([(96, 214), (128, 232), (96, 250)], fill=YELLOW + (255,))
    d.text((210, 232), "OPEN", font=font('marker', 40), fill=RED, anchor='mm', stroke_width=4, stroke_fill=INK)
    d.text((160, 314), "ALL NIGHT", font=font('marker', 30), fill=CREAM, anchor='mm', stroke_width=3, stroke_fill=INK)
    return layer


def build_assets(S):
    cfg, BEATS = S['cfg'], S['BEATS']
    A = {}
    A['bg'] = cfg['bg']()
    A['bg_reveal'] = cfg['bg_rev']()
    if cfg.get('beat_bgs'):
        A['beat_bgs'] = [fn() for fn in cfg['beat_bgs']]

    # header
    hdr = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(330, 62, color=cfg['hdr_l_bg'], alpha=236, seed=23).rotate(-2.5, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp, 34, 22)
    d = ImageDraw.Draw(hdr)
    d.text((34 + 165, 22 + 31), "BLITZ ARCADE", font=font('archivo', 30), fill=cfg['hdr_l_fg'], anchor='mm')
    tp2 = tape(330, 62, color=cfg['hdr_r_bg'], alpha=240, seed=24).rotate(2.0, resample=Image.BICUBIC, expand=True)
    blit(hdr, tp2, 712, 22)
    d = ImageDraw.Draw(hdr)
    gsize = 28 if len(cfg['game']) > 15 else 31
    d.text((712 + 165, 22 + 31), cfg['game'], font=font('type', gsize), fill=cfg['hdr_r_fg'], anchor='mm')
    d.text((540, 56), cfg['hdr_sub'], font=font('type', 26), fill=CREAM, anchor='mm', stroke_width=3, stroke_fill=INK)
    A['header'] = hdr

    # footer
    strip, sp = torn_paper(1040, 96, cfg['footer_bg'], seed=141, edge=6, pad=14, shadow_alpha=0.55)
    d = ImageDraw.Draw(strip)
    url = cfg.get('url', 'https://arcade-vault-rzi4mf.freebuff.site/')
    d.text((strip.width / 2, sp + 28), cfg['game'] + "  ·  PLAY FREE AT ARCADE VAULT", font=font('marker', 34),
           fill=cfg['cream'], anchor='mm')
    d.text((strip.width / 2, sp + 68), url, font=font('type', 26 if len(url) > 40 else 30),
           fill=cfg['accent'], anchor='mm')
    A['footer'] = strip
    A['footer_pos'] = (20, 1782)

    # progress strip
    sp_img, sp_pad = torn_paper(900, 84, cfg['strip_paper'], seed=151, edge=5, pad=10, shadow_alpha=0.42)
    A['strip'] = sp_img
    A['strip_pos'] = (90 - sp_pad, 978 - sp_pad)

    for bi, b in enumerate(BEATS):
        rot = (-1.1, 1.0, -0.8, 1.1, -0.9)[bi % 5]
        head, hpad = text_card(b['head'], 'marker', b.get('head_size', 76), cfg['ink'], 1000, cfg['cream'], seed=500 + bi,
                               hl_lines=b['hl'], hl_color=cfg['accent'], pad_x=44, pad_y=26, rot=rot, edge=10, gap=2)
        b['head_layer'] = head
        b['head_pos'] = (540 - head.width / 2, 100 - hpad)
        name, detail, verdict, vcol = b['card']
        b['card_layer'] = C.build_card(name, detail, verdict, vcol, seed=600 + bi * 7)
        if b['stamp']:
            st_txt, st_col, st_t = b['stamp']
            st_size = 76 if len(st_txt) <= 5 else (56 if len(st_txt) <= 8 else 40)
            b['stamp_layer'] = stamp_layer(st_txt, st_col, st_size, 'archivo', seed=700 + bi, angle=(-9 if bi % 2 else 8))
            b['stamp_t'] = st_t
        else:
            b['stamp_layer'] = None
            b['stamp_t'] = 0.0
        b['punch_layer'] = D.marker_line(b['punch'], 50, cfg['ink'], hl_color=cfg['accent'], maxw=960, seed=800 + bi)
        b['punch_pos'] = (540 - b['punch_layer'].width / 2, 1470 - b['punch_layer'].height / 2)

    # ---------------- reveal assets
    rh = Image.new('RGBA', (W, 110), (0, 0, 0, 0))
    tp = tape(560, 62, color=cfg['rev_hdr_bg'], alpha=236, seed=113).rotate(-1.5, resample=Image.BICUBIC, expand=True)
    blit(rh, tp, 260, 24)
    d = ImageDraw.Draw(rh)
    d.text((540, 24 + 31), "BLITZ ARCADE  ·  ONE MORE THING", font=font('archivo', 28), fill=cfg['rev_hdr_fg'], anchor='mm')
    A['rev_header'] = rh

    if cfg['doodle'] == 'clock':
        A['doodle'] = doodle_clock()
    elif cfg['doodle'] == 'eye':
        A['doodle'] = D.doodle_eye(210, MINT)
    elif cfg['doodle'] == 'magnifier':
        A['doodle'] = doodle_magnifier()
    elif cfg['doodle'] == 'checklist':
        A['doodle'] = doodle_checklist()
    elif cfg['doodle'] == 'bolt':
        A['doodle'] = doodle_bolt()
    elif cfg['doodle'] == 'rules':
        A['doodle'] = doodle_rules()
    elif cfg['doodle'] == 'mirror':
        A['doodle'] = doodle_mirror()
    elif cfg['doodle'] == 'gavel':
        A['doodle'] = doodle_gavel()
    elif cfg['doodle'] == 'stairs':
        A['doodle'] = doodle_stairs()
    elif cfg['doodle'] == 'onestar':
        A['doodle'] = doodle_worst()
    elif cfg['doodle'] == 'think':
        A['doodle'] = doodle_think()
    elif cfg['doodle'] == 'key':
        A['doodle'] = doodle_key()
    elif cfg['doodle'] == 'open':
        A['doodle'] = doodle_open()
    elif cfg['doodle'] == 'sign':
        A['doodle'] = doodle_sign()
    else:
        A['doodle'] = C.doodle_door(240, 310)

    A['compact'] = D.marker_line(cfg['compact'], 46, cfg['cream'], hl_color=cfg['hl_dark'], maxw=1000, seed=171)
    r1a_size = 48 if len(cfg['r1a']) <= 36 else 42
    r1b_size = 52 if len(cfg['r1b']) <= 34 else 44
    r1c_size = 74 if len(cfg['r1c']) <= 22 else 64
    A['r1a'] = D.marker_line(cfg['r1a'], r1a_size, cfg['cream'], hl_color=cfg['hl_dark'], maxw=980, seed=172)
    A['r1b'] = D.marker_line(cfg['r1b'], r1b_size, cfg['cream'], hl_color=cfg['hl_dark'], maxw=980, seed=173)
    A['r1c'] = D.marker_line(cfg['r1c'], r1c_size, cfg['accent'], maxw=980, seed=174, hl_all=False)

    verse, vp = text_card(cfg['verse'], 'lora', cfg['verse_size'], cfg['ink'], 980, cfg['cream'], seed=181,
                          hl_lines=(), pad_x=42, pad_y=28, rot=-0.6, edge=10, gap=4, line_spacing=cfg['verse_ls'])
    A['verse_card'] = verse
    A['verse_pos'] = (540 - verse.width / 2, 214 - vp)
    A['verse_ref'] = stamp_layer(cfg['verse_ref'], RED, 44, 'archivo', seed=182, angle=-3)
    A['verse_ref_pos'] = (540 - A['verse_ref'].width / 2, 200 - A['verse_ref'].height / 2)

    gospel_lines = cfg['gospel']
    f = font('marker', 38)
    d0 = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    lh = sum(f.getmetrics()) + 8
    gw = 1000
    gh = int(lh * len(gospel_lines) + 64)
    gcard, gp = torn_paper(gw, gh, (238, 226, 200), seed=183, edge=10, pad=16, shadow_alpha=0.45)
    A['gospel_card'] = gcard
    A['gospel_pos'] = (540 - gcard.width / 2, 560 - gp)
    A['gospel_lines'] = []
    for i, ln in enumerate(gospel_lines):
        lw = d0.textlength(ln, font=f)
        lay = Image.new('RGBA', (int(lw) + 60, int(lh) + 20), (0, 0, 0, 0))
        dd = ImageDraw.Draw(lay)
        if i in cfg['gospel_hl']:
            hl = highlight(int(lw + 24), int(lh * 0.62), color=YELLOW, seed=190 + i)
            lay.alpha_composite(hl, (10, 14))
            dd = ImageDraw.Draw(lay)
        dd.text((30, 8), ln, font=f, fill=INK)
        A['gospel_lines'].append((lay, 540 - lay.width / 2, 560 + 30 + i * lh - 8))

    qsize = 66 if len(cfg['question']) <= 30 else (54 if len(cfg['question']) <= 52 else 44)
    q, qp = text_card(cfg['question'], 'marker', qsize, cfg['ink'], 980, cfg['accent'], seed=185,
                      hl_lines=(), pad_x=44, pad_y=30, rot=1.2, edge=10, gap=2)
    A['q_card'] = q
    A['q_pos'] = (540 - q.width / 2, 1120 - qp)
    A['q_comment'] = stamp_layer("COMMENT BELOW", RED, 44, 'archivo', seed=186, angle=-4)
    A['q_arrow'] = doodle_arrow(120, color=RED, width=9, seed=8, curve=0.2).rotate(-90, expand=True)

    ec, ep = torn_paper(1000, 290, cfg['end_bg'], seed=187, edge=8, pad=16, shadow_alpha=0.6)
    d = ImageDraw.Draw(ec)
    d.text((ec.width / 2, ep + 62), cfg['end_name'], font=font('anton', cfg['end_name_size']), fill=cfg['end_name_col'], anchor='mm')
    d.text((ec.width / 2, ep + 150), "Play free at Arcade Vault", font=font('marker', 52), fill=CREAM, anchor='mm')
    d.text((ec.width / 2, ep + 222), url, font=font('type', 30 if len(url) > 40 else 34), fill=CREAM, anchor='mm')
    if cfg.get('end_logo'):
        ec.alpha_composite(doodle_bolt(110, 124), (ep + 6, ep + 16))
    A['end_card'] = ec
    A['end_pos'] = (540 - ec.width / 2, 1556 - ep)

    if cfg.get('logo_beat') is not None:
        board, bp = torn_paper(1000, 562, (16, 15, 22), seed=199, edge=10, pad=16, shadow_alpha=0.6)
        d = ImageDraw.Draw(board)
        d.rectangle([bp + 18, bp + 18, board.width - bp - 18, board.height - bp - 18], outline=(244, 234, 210, 110), width=4)
        bolt = doodle_bolt(210, 228)
        blit(board, bolt, board.width / 2 - 105, bp + 34)
        d = ImageDraw.Draw(board)
        d.text((board.width / 2, bp + 334), "BLITZ STUDIOS", font=font('anton', 104), fill=YELLOW, anchor='mm')
        d.text((board.width / 2, bp + 418), "THREE ORIGINAL GAMES", font=font('marker', 42), fill=CREAM, anchor='mm')
        d.text((board.width / 2, bp + 478), "PLAY SOMETHING DIFFERENT", font=font('type', 32), fill=(190, 170, 140), anchor='mm')
        A['logo_board'] = board

    if cfg.get('countdown'):
        cd = cfg['countdown']
        A['count_badges'] = [countdown_badge(str(cd['count'] - k), RED, seed=910 + k, angle=(-6 if k % 2 else 5))
                             for k in range(cd['count'])]
    return A


# ------------------------------------------------------------------ per-ad render helpers
def current_beat(S, t):
    for b in S['BEATS']:
        if b['t0'] <= t < b['t1']:
            return b
    return S['BEATS'][-1]


_cache = {'key': None, 'idx': -1, 'img': None}


def load_src(S, idx, gdir=None, gmax=None):
    gdir = gdir or S['cfg']['frames_dir']
    gmax = S['cfg']['max_frame'] if gmax is None else gmax
    idx = max(0, min(gmax, int(idx)))
    k = (gdir, idx)
    if _cache['key'] != k:
        _cache['img'] = Image.open(os.path.join(gdir, f'f_{idx:05d}.jpg')).convert('RGB')
        _cache['key'] = k
    return _cache['img']


def clip_for(b, t):
    for c in b['clips']:
        if c['start'] <= t < c['end'] or c is b['clips'][-1]:
            u = clamp((t - c['start']) / max(1e-6, c['end'] - c['start']))
            a, bb = c['src']
            idx = int(round(a + (bb - 1 - a) * u))
            crop = tuple(lerp(c['crop'][k], c['crop2'][k], u) for k in range(3))
            return idx, crop, c.get('gdir'), c.get('gmax')
    c = b['clips'][-1]
    return c['src'][0], c['crop'], c.get('gdir'), c.get('gmax')


def compose_gameplay(S, A, t):
    cfg, BEATS = S['cfg'], S['BEATS']
    b = current_beat(S, t)
    bi = BEATS.index(b)
    if cfg.get('beat_bgs'):
        canvas = A['beat_bgs'][bi].copy()
    else:
        canvas = A['bg'].copy()
    if cfg.get('beat_rain'):
        rfn = cfg['beat_rain'][bi]
        if rfn:
            rfn(canvas, t)
    elif cfg['style'] in ('clock', 'guest', 'store'):
        C.draw_rain(canvas, t)
    elif cfg['style'] in ('inspect', 'fired', 'mirror', 'judge', 'worst', 'shift', 'wrongin', 'rules', 'trailer2'):
        V.draw_rain(canvas, t)
    lt = t - b['t0']
    shake_x = shake_y = 0
    if b['stamp_layer'] is not None:
        dt = t - (b['t0'] + b['stamp_t'])
        if 0 <= dt < 0.22:
            amp = 10 * (1 - dt / 0.22)
            shake_x = amp * math.sin(dt * 90)
            shake_y = amp * math.cos(dt * 70)

    if cfg.get('logo_beat') is not None and b is BEATS[cfg['logo_beat']]:
        lb = A['logo_board']
        blit(canvas, lb, 540 - lb.width / 2 + shake_x, 632 - lb.height / 2 + shake_y)
    else:
        idx, crop, gdir, gmax = clip_for(b, t)
        src = load_src(S, idx, gdir, gmax)
        grade = (1.05, 1.05) if cfg['style'] == 'brain' else (1.04, 1.02)
        ang = -0.7 if cfg['style'] == 'brain' else 0.7
        panel = make_panel(src, crop, 1000, 562, angle=ang, seed=13, paper=(238, 226, 200), grade=grade)
        blit(canvas, panel, 540 - panel.width / 2 + shake_x, 632 - panel.height / 2 + shake_y)
    if cfg['style'] in ('clock', 'worst', 'shift', 'wrongin', 'rules', 'trailer2'):
        C.flicker_tube(canvas, t)
    blit(canvas, A['header'], 0, 0)

    # countdown badge (inspect): 5 4 3 2 1 across the close-up beat
    if cfg.get('countdown') and b is BEATS[cfg['countdown']['beat']]:
        cd = cfg['countdown']
        cstep = b['dur'] / cd['count']
        ck = min(cd['count'] - 1, max(0, int(lt / cstep)))
        cfrac = (lt - ck * cstep) / cstep
        csc = 1.0 + 0.22 * max(0.0, 1 - cfrac * 7)
        blit_scaled(canvas, A['count_badges'][ck], cd['x'] + shake_x, cd['y'] + shake_y, scale=csc, alpha=1.0)

    # headline
    if b is BEATS[0]:
        sc, al = 1.0, 1.0
    else:
        u = clamp(lt / 0.16)
        sc = 1.14 - 0.14 * ease_out(u)
        al = clamp(u * 2.5)
    blit_scaled(canvas, b['head_layer'], 540 + shake_x, 100 + b['head_layer'].height / 2 + shake_y, scale=sc, alpha=al)

    # note card
    cu = 1.0 if b is BEATS[0] else clamp((lt - 0.08) / 0.16)
    if cu > 0:
        csc = 1.15 - 0.15 * ease_out(cu)
        blit_scaled(canvas, b['card_layer'], 540 + shake_x, 1290 + shake_y, scale=csc, alpha=clamp(cu * 2.5))

    # stamp
    if b['stamp_layer'] is not None:
        su = clamp((lt - b['stamp_t']) / 0.11)
        if su > 0:
            sc = 1.9 - 0.9 * ease_out(su)
            blit_scaled(canvas, b['stamp_layer'], 862 + shake_x, 1374 + shake_y, scale=sc, alpha=clamp(su * 3))

    # punch line
    pu = 1.0 if b is BEATS[0] else clamp((lt - 0.22) / 0.16)
    if pu > 0:
        sc = 1.12 - 0.12 * ease_out(pu)
        blit_scaled(canvas, b['punch_layer'], 540 + shake_x, 1470 + shake_y, scale=sc, alpha=clamp(pu * 2.5))

    # progress strip
    blit(canvas, A['strip'], *A['strip_pos'])
    d = ImageDraw.Draw(canvas)
    left, right = b['strip']
    d.text((120, 1020), left, font=font('type', 29), fill=INK, anchor='lm')
    d.text((960, 1020), right, font=font('marker', 34), fill=cfg['strip_hi'], anchor='rm')

    blit(canvas, A['footer'], *A['footer_pos'])
    return canvas


def compose_reveal(S, A, t):
    cfg = S['cfg']
    R1_T, R2_T, R3_T = S['R1_T'], S['R2_T'], S['R3_T']
    canvas = A['bg_reveal'].copy()
    blit(canvas, A['rev_header'], 0, 0)

    if t < R2_T + 0.25:
        fade = 1.0 if t < R2_T else clamp(1 - (t - R2_T) / 0.25)
        u = clamp((t - (R1_T + 0.10)) / 0.3)
        if u > 0:
            blit_scaled(canvas, A['doodle'], 540, 350, scale=0.7 + 0.3 * ease_out_back(u), alpha=clamp(u * 2.5) * fade)
        for (key, tt, yy) in [('r1a', R1_T + 0.30, 650), ('r1b', R1_T + 1.00, 790), ('r1c', R1_T + 1.55, 1000)]:
            u = clamp((t - tt) / 0.2)
            if u > 0:
                lay = A[key]
                blit_scaled(canvas, lay, 540, yy, scale=1.1 - 0.1 * ease_out(u), alpha=clamp(u * 2.5) * fade)
    else:
        u = clamp((t - (R2_T + 0.15)) / 0.2)
        blit_scaled(canvas, A['compact'], 540, 124, scale=1.06 - 0.06 * ease_out(u), alpha=clamp(u * 2.5))

    if t >= R2_T:
        u = clamp((t - R2_T) / 0.18)
        sc = 1.12 - 0.12 * ease_out(u)
        blit_scaled(canvas, A['verse_card'], 540, 214 + A['verse_card'].height / 2, scale=sc, alpha=clamp(u * 2.5))
        blit_scaled(canvas, A['verse_ref'], 540, 200, scale=sc, alpha=clamp(u * 2.5))
        gu = clamp((t - (R2_T + 0.35)) / 0.2)
        if gu > 0:
            blit_scaled(canvas, A['gospel_card'], 540, 560 + A['gospel_card'].height / 2, scale=1.08 - 0.08 * ease_out(gu), alpha=clamp(gu * 2.5))
            times = [0.15, 1.15, 2.15, 3.15, 4.15]
            sc_t = min(1.0, max(0.55, (S['DUR']['r2'] - 0.4) / 4.4))
            for i, (lay, lx, ly) in enumerate(A['gospel_lines']):
                lu = clamp((t - (R2_T + times[i] * sc_t)) / 0.18)
                if lu > 0:
                    blit_scaled(canvas, lay, lx + lay.width / 2, ly + lay.height / 2, scale=1.1 - 0.1 * ease_out(lu), alpha=clamp(lu * 2.5))

    if t >= R3_T:
        u = clamp((t - R3_T) / 0.16)
        sc = 1.16 - 0.16 * ease_out(u)
        qy = 1110 + A['q_card'].height / 2
        blit_scaled(canvas, A['q_card'], 540, qy, scale=sc, alpha=clamp(u * 2.5))
        cu = clamp((t - (R3_T + 0.30)) / 0.18)
        if cu > 0:
            blit_scaled(canvas, A['q_comment'], 540, 1110 + A['q_card'].height + 52, scale=1.2 - 0.2 * ease_out(cu), alpha=clamp(cu * 2.5))
            blit_scaled(canvas, A['q_arrow'], 540, 1110 + A['q_card'].height + 142, scale=1.0, alpha=clamp(cu * 2.5))

    eu = clamp((t - (R1_T + 0.25)) / 0.22)
    if eu > 0:
        pulse = 1.0
        if t >= R3_T:
            pulse = 1.0 + 0.035 * math.sin((t - R3_T) * 9.0) * clamp(1 - (t - R3_T) / 1.2)
        sc = (1.12 - 0.12 * ease_out(eu)) * pulse
        blit_scaled(canvas, A['end_card'], 540, 1556 + A['end_card'].height / 2, scale=sc, alpha=clamp(eu * 2.5))
    return canvas


def compose(S, A, f):
    t = f / FPS
    if t < S['R1_T']:
        canvas = compose_gameplay(S, A, t)
    else:
        canvas = compose_reveal(S, A, t)
    return finish_frame(canvas, f)


# ------------------------------------------------------------------ audio
def build_audio(S, A):
    cfg = S['cfg']
    BEATS, R1_T, R2_T, R3_T, TOTAL = S['BEATS'], S['R1_T'], S['R2_T'], S['R3_T'], S['TOTAL']
    AUDIO_DIR = cfg['audio_dir']
    dur = TOTAL
    vo_tr = Track(dur)
    vo_events = [(b['t0'], b['vo']) for b in BEATS] + [(R1_T, 'r1'), (R2_T, 'r2'), (R3_T, 'r3')]
    for (t0, lid) in vo_events:
        wav = load_wav_mono(os.path.join(AUDIO_DIR, lid + '.wav'))
        wav = wav / (np.max(np.abs(wav)) + 1e-9) * 0.92
        vo_tr.add(wav, t0, 1.0, 0.0)

    mus = Track(dur)
    end_groove = R1_T + 0.15
    style = cfg['style']

    if style in ('brain', 'door', 'ceiling', 'think', 'path', 'solve', 'logic', 'satisfy', 'reality', 'trailer3', 'gohome', 'everycustomer', 'feel', 'stranger', 'endings', 'nightshift'):
        # 116 BPM puzzle-box synth (same family as Short 03)
        bpm = 116.0
        beat = 60.0 / bpm
        chords = [(57, [57, 60, 64]), (64, [64, 67, 71]), (53, [53, 57, 60]), (55, [55, 59, 62])]
        nbars = int(end_groove / (4 * beat)) + 1
        for bar in range(nbars):
            t_bar = bar * 4 * beat
            if t_bar >= end_groove:
                break
            root, triad = chords[bar % 4]
            for k in range(4):
                tk = t_bar + k * beat
                n = int(0.2 * SR); tt = np.arange(n) / SR
                kick = np.sin(2 * np.pi * (52 + 80 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 16)
                mus.add(kick.astype(np.float32), tk, 0.52, 0.0)
                if k in (1, 3):
                    sn = fft_filter(noise(0.15, 300 + bar * 5 + k), lo=1200, hi=7000, order=2) * np.exp(-np.arange(int(0.15 * SR)) / SR * 30)
                    mus.add(sn.astype(np.float32), tk, 0.26, 0.05)
                for h in (0.0, 0.5):
                    th = tk + h * beat
                    hn = int(0.045 * SR); ht = np.arange(hn) / SR
                    hat = fft_filter(noise(0.045, int(th * 900) % 9999), lo=6500, hi=12000, order=2) * np.exp(-ht * 80)
                    mus.add(hat.astype(np.float32), th, 0.10 if h == 0 else 0.06, -0.25 if h == 0 else 0.25)
            bass_pat = [(0.0, 0, 0.4), (0.5, 0, 0.3), (1.0, 7, 0.3), (1.5, 0, 0.35), (2.0, 12, 0.3), (2.5, 7, 0.3), (3.0, 0, 0.35), (3.5, 7, 0.3)]
            for (bt, semi, d) in bass_pat:
                f0 = midi(root - 12 + semi)
                s = osc(f0, d * beat, 'tri') * adsr(int(d * beat * SR), 0.004, 0.05, 0.6, 0.04)
                s = fft_filter(s, hi=700, order=2)
                mus.add(s, t_bar + bt * beat, 0.46, 0.0)
            arp = [(0.0, 69), (0.25, 76), (0.5, 72), (0.75, 76), (1.0, 69), (1.25, 79), (1.5, 72), (1.75, 76),
                   (2.0, 69), (2.25, 76), (2.5, 74), (2.75, 72), (3.0, 69), (3.25, 72), (3.5, 76), (3.75, 72)]
            if bar % 2 == 1:
                arp = [(bt, m + 2) for (bt, m) in arp]
            for (bt, m) in arp:
                s = osc(midi(m + 12), 0.2, 'square') * adsr(int(0.2 * SR), 0.003, 0.04, 0.25, 0.05)
                s = fft_filter(s, hi=3200, order=2)
                mus.add(s, t_bar + bt * beat, 0.095, 0.3 if bt % 0.5 == 0 else -0.3)
            for m in triad:
                s = osc(midi(m + 12), 0.7, 'soft') * adsr(int(0.7 * SR), 0.005, 0.15, 0.2, 0.3)
                mus.add(s, t_bar, 0.075, (m - 63) / 40.0)
    else:
        # rainy noir bed: clock/store = 80 BPM Dm/Bb/Gm/A (Short 04 family), guest = 76 BPM Am/F/Dm/E (Short 02 family),
        # inspect = 96 BPM ticking countdown bed
        if style in ('clock', 'store', 'trailer', 'trailer3', 'studio', 'gohome', 'everycustomer', 'feel', 'stranger', 'endings', 'nightshift'):
            bpm, prog, high = 80.0, [(38, [50, 53, 57, 60]), (46, [53, 58, 62, 65]), (43, [55, 58, 62, 65]), (45, [57, 61, 64, 67])], [74, 70, 73, 69]
            bass_pat = [(0.0, 0, 1.1), (1.5, 7, 0.45), (2.0, 0, 0.9), (3.5, 5, 0.45)]
            hi_lo, hi_hi, drone = 650, 5400, (49.0, 73.4, 98.0)
        else:
            bpm = 100.0 if style in ('fired', 'shift') else (96.0 if style == 'inspect' else (104.0 if style == 'worst' else (90.0 if style in ('judge', 'rules') else (84.0 if style in ('mirror', 'wrongin') else (80.0 if style == 'trailer2' else 76.0)))))
            prog, high = [(45, [57, 60, 64, 67]), (41, [53, 57, 60, 64]), (38, [50, 53, 57, 60]), (40, [52, 56, 59, 62])], [76, 72, 74, 71]
            bass_pat = [(0.0, 0, 1.1), (1.5, 7, 0.5), (2.0, 0, 0.9), (3.5, -2, 0.4)]
            hi_lo, hi_hi, drone = 700, 5200, (55.0, 82.4, 110.0)
        beat = 60.0 / bpm
        rn = int(end_groove * SR)
        rain_l = fft_filter(noise(end_groove, 301), lo=hi_lo, hi=hi_hi, order=2)
        rain_r = fft_filter(noise(end_groove, 302), lo=hi_lo, hi=hi_hi, order=2)
        tt = np.arange(rn, dtype=np.float32) / SR
        mod = 0.74 + 0.26 * np.sin(2 * np.pi * 0.13 * tt) * np.sin(2 * np.pi * 0.041 * tt + 1)
        mus.buf[:rn, 0] += rain_l * mod * 0.09
        mus.buf[:rn, 1] += rain_r * mod * 0.09
        dr = (osc(drone[0], end_groove, 'sine') + 0.5 * osc(drone[1], end_groove, 'sine') + 0.25 * osc(drone[2], end_groove, 'tri'))
        dr *= (0.8 + 0.2 * np.sin(2 * np.pi * 0.075 * np.arange(len(dr)) / SR))
        mus.add(dr, 0.0, 0.12, 0.0)
        nbars = int(end_groove / (4 * beat)) + 1
        for bar in range(nbars):
            t_bar = bar * 4 * beat
            if t_bar >= end_groove:
                break
            root, chord = prog[bar % 4]
            for k in range(8):
                tk = t_bar + k * beat * 0.5
                n = int(0.05 * SR)
                t = np.arange(n, dtype=np.float32) / SR
                tick = fft_filter(noise(0.05, 400 + bar * 11 + k), lo=1800, hi=5200, order=2) * np.exp(-t * 95)
                tick += np.sin(2 * np.pi * (1450 if k % 2 == 0 else 1110) * t) * np.exp(-t * 125) * 0.5
                mus.add(tick.astype(np.float32), tk, 0.09 if k % 2 == 0 else 0.06, -0.3 if k % 2 == 0 else 0.3)
            for (bt, semi, d) in bass_pat:
                f0 = midi(root - 12 + semi)
                s = (osc(f0, d * beat, 'tri') + 0.4 * osc(f0, d * beat, 'sine')) * adsr(int(d * beat * SR), 0.008, 0.12, 0.45, 0.08)
                s = fft_filter(s, hi=520, order=2)
                mus.add(s, t_bar + bt * beat, 0.42, 0.0)
            for bt, d in [(0.0, 1.6), (2.5, 1.2)]:
                for j, m in enumerate(chord):
                    s = osc(midi(m), d * beat, 'soft') * adsr(int(d * beat * SR), 0.02, 0.25, 0.35, 0.25)
                    tt2 = np.arange(len(s), dtype=np.float32) / SR
                    s *= 0.85 + 0.15 * np.sin(2 * np.pi * 4.2 * tt2)
                    mus.add(s, t_bar + bt * beat, 0.085, (j - 1.5) * 0.22)
            if bar % 2 == 1:
                m = high[(bar // 2) % 4]
                s = osc(midi(m), 2.2 * beat, 'sine', vibrato=0.006, vib_rate=4.0) * adsr(int(2.2 * beat * SR), 0.4, 0.3, 0.5, 0.6)
                mus.add(s, t_bar + 2.0 * beat, 0.05, 0.35)
    if style in ('trailer', 'trailer3', 'studio'):
        # cinematic rise under the montage (beats 4-5)
        t_rise = BEATS[3]['t0']
        span = max(0.5, R1_T - t_rise)
        tr = np.arange(int(span * SR), dtype=np.float32) / SR
        pad = (osc(midi(62), span, 'soft') + 0.7 * osc(midi(69), span, 'soft')
               + 0.5 * osc(midi(74), span, 'sine', vibrato=0.004, vib_rate=4.5)) * 0.10
        pad *= (tr / span) ** 1.6
        mus.add(pad, t_rise, 1.0, 0.2)
    tt = np.arange(mus.n, dtype=np.float32) / SR
    fade = np.clip((end_groove - tt) / 0.7, 0, 1)
    mus.buf *= fade[:, None]

    # reveal bed
    rev = Track(dur)
    rev_chords = [(48, [60, 64, 67, 72]), (55, [59, 62, 67, 71]), (57, [60, 64, 69, 72]), (53, [60, 65, 69, 72])]
    seg = 2.75
    t_r = R1_T
    k = 0
    while t_r < dur:
        root, notes = rev_chords[k % 4]
        for m in notes:
            s = osc(midi(m), seg + 0.6, 'soft') * adsr(int((seg + 0.6) * SR), 0.25, 0.3, 0.7, 0.5)
            rev.add(s, t_r, 0.075, (m - 64) / 30.0)
        s = osc(midi(root - 12), seg, 'sine') * adsr(int(seg * SR), 0.05, 0.2, 0.7, 0.3)
        rev.add(s, t_r, 0.22, 0.0)
        for i in range(8):
            m = notes[i % len(notes)] + 12
            s = osc(midi(m), 0.32, 'soft') * adsr(int(0.32 * SR), 0.004, 0.08, 0.3, 0.12)
            rev.add(s, t_r + i * (seg / 8), 0.085, 0.25 if i % 2 else -0.25)
        t_r += seg
        k += 1
    rv = reverb(rev.buf[:, 0], decay=1.4, mix=0.3, seed=6)
    rev.buf = np.stack([rv, np.roll(rv, 240)], axis=1)

    # SFX
    sfx = Track(dur)

    def whoosh(t, g=0.2):
        sfx.add(sfx_whoosh(0.26, int(t * 100) % 999), t - 0.06, g, 0.0)

    for b in BEATS:
        whoosh(b['t0'])
        sfx.add(sfx_pop(470), b['t0'] + 0.02, 0.2, -0.2)
        if b['stamp_layer'] is not None:
            sfx.add(sfx_thud(), b['t0'] + b['stamp_t'], 0.5, 0.0)
    for (bi, kind, off, gain) in cfg['beat_sfx']:
        tb = BEATS[min(bi, len(BEATS) - 1)]['t0'] + off
        if kind == 'heartbeat':
            sfx.add(sfx_heartbeat(), tb, gain, 0.0)
        elif kind == 'bell':
            sfx.add(sfx_bell(659.3 if style in ('guest', 'inspect', 'mirror') else 880.0, 1.0), tb, gain, 0.0)
        elif kind == 'click':
            sfx.add(sfx_click(int(tb * 10) % 99), tb, gain, 0.0)
        elif kind == 'whoosh':
            sfx.add(sfx_whoosh(0.4, int(tb * 10) % 99), tb, gain, 0.0)
        elif kind == 'fanfare':
            sfx.add(sfx_fanfare(), tb, gain, 0.0)
        elif kind == 'chime':
            sfx.add(sfx_chime(1318.5, 1.4), tb, gain, 0.0)
        elif kind == 'warp':
            sfx.add(sfx_whoosh(0.55, 7), tb, gain, 0.0)
            for i, fr in enumerate([440.0, 587.3, 880.0, 1174.7, 1568.0]):
                sfx.add(sfx_chime(fr, 0.45), tb + i * 0.07, gain * 0.42, -0.32 if i % 2 else 0.32)
            sfx.add(sfx_whoosh(0.3, 11), tb + 0.38, gain * 0.6, 0.0)
    if cfg.get('countdown'):
        cd = cfg['countdown']
        cb = BEATS[cd['beat']]
        cstep = cb['dur'] / cd['count']
        for k in range(cd['count']):
            tk = cb['t0'] + k * cstep
            sfx.add(sfx_click(20 + k), tk, 0.40, -0.18 if k % 2 else 0.18)
            sfx.add(sfx_pop(460 + 50 * k), tk, 0.24, 0.2 if k % 2 else -0.2)
    for (t, f0) in [(R1_T, 1046.5), (R2_T, 1318.5), (R3_T, 1568.0)]:
        sfx.add(sfx_chime(f0, 1.2), t, 0.16, 0.0)
        whoosh(t, 0.15)

    music = mus.buf + rev.buf * 0.95
    rv2 = reverb(music[:, 0], decay=0.9, mix=0.12, seed=10)
    music = np.stack([rv2, rv2], axis=1)
    music = duck(music, vo_tr.buf, depth=0.5)
    mix = vo_tr.buf * 1.0 + music * 0.62 + sfx.buf * 0.9
    mix = master(mix, peak=0.93)
    out_wav = os.path.join(AUDIO_DIR, 'mix.wav')
    write_wav(out_wav, mix)
    return out_wav


def main():
    key = sys.argv[1] if len(sys.argv) > 1 else 'clock'
    mode = sys.argv[2] if len(sys.argv) > 2 else 'render'
    S = setup(key)
    A = build_assets(S)
    if mode == 'stills':
        os.makedirs(STILLS_DIR, exist_ok=True)
        for i, ts in enumerate(sys.argv[3:]):
            t = float(ts)
            f = int(round(t * FPS))
            img = compose(S, A, f)
            p = os.path.join(STILLS_DIR, f'{key}_{i:02d}_{t:05.2f}.png')
            img.save(p)
            print(p)
        return
    print(f'[{key}] story end / reveal at {S["R1_T"]:.2f}s, r2 {S["R2_T"]:.2f}s, r3 {S["R3_T"]:.2f}s, total {S["TOTAL"]:.2f}s, frames {S["NFRAMES"]}')
    wav = build_audio(S, A)
    print('audio:', wav)
    out = S['cfg']['out']
    if len(sys.argv) > 3:
        out = sys.argv[3]

    def gen():
        for f in range(S['NFRAMES']):
            yield compose(S, A, f)
            if f % 150 == 0:
                print(f'frame {f}/{S["NFRAMES"]}', flush=True)

    n = encode_video(gen(), wav, out, S['NFRAMES'])
    print('encoded', n, 'frames ->', out)


if __name__ == '__main__':
    main()
