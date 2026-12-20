#!/usr/bin/env python3
"""Per-video configs for the Blitz Arcade aura Shorts (2160x3840, 30 fps)."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ARCADE = os.path.dirname(HERE)
CAP = os.path.join(HERE, 'capture')

YELLOW = (255, 214, 64)
RED = (232, 46, 42)
GREEN = (70, 232, 130)
ORANGE = (255, 126, 36)
CYAN = (86, 220, 255)
PINK = (255, 86, 170)
WHITE = (255, 252, 244)


def shot(t0, dur, src0, segs=None, speed=1.0, **kw):
    d = dict(t0=t0, dur=dur, src0=src0, segs=segs or [(dur, speed)])
    d.update(kw)
    return d


# =====================================================================================
# 01  LAST SECOND: RUSH DELIVERY  — the slide / letter smash
# =====================================================================================
RUSH = dict(
    key='rush-s01', game='LAST SECOND: RUSH DELIVERY',
    src=dict(dir=os.path.join(CAP, 'rush')),
    bpm=150, root=58, prog=[0, 8, 3, 10],
    total=25.6, end_t=22.0, seed=11,
    bg0=(36, 20, 14), bg1=(12, 8, 10), accent=YELLOW, accent2=RED,
    hook_lines=['bro really said', '“slide under it”'], hook_hl=(1,), hook_y=352, hook_size=178, hook_t1=1.6,
    shots=[], texts=[], aura_keys=[(0.0, 0), (22.0, 0)], deltas=[], status=[], flashes=[], sfx=[],
    ribbons={}, verse='', verse_ref='', end_name='', end_plat='', end_link='',
)

# =====================================================================================
# 02  WRONG DIMENSION — the ceiling walk
# =====================================================================================
DIM = dict(
    key='wrong-dimension-s02', game='WRONG DIMENSION',
    src=dict(dir=os.path.join(ARCADE, 'capture-dimension', 'frames')),
    bpm=150, root=57, prog=[0, 8, 3, 10],
    total=24.0, end_t=20.4, seed=22,
    bg0=(16, 24, 60), bg1=(8, 10, 26), accent=CYAN, accent2=YELLOW,
    hook_lines=['bro really said', '“gravity is optional”'], hook_hl=(1,), hook_y=352, hook_size=170, hook_t1=1.6,
    shots=[
        # room 13 "around the room": walls roll, gravity flips to the ceiling
        shot(0.0, 1.6, 1652, [(1.6, 0.45)], zoom=1.30, push=0.05, cx=0.50, cy=0.50),
        shot(1.6, 1.6, 1674, [(1.6, 0.55)], zoom=1.16, push=0.06, cx=0.50, cy=0.46),
        # freeze on the ROOM CLEAR card
        shot(3.2, 1.0, 1690, kind='freeze', zoom=1.24, push=0.14, cx=0.50, cy=0.46),
        # room 14: upside-down door
        shot(4.2, 1.4, 1748, [(1.4, 0.70)], zoom=1.13, push=0.05, cx=0.46, cy=0.50),
        shot(5.6, 1.6, 1774, [(1.6, 0.72)], zoom=1.10, push=0.06, cx=0.50, cy=0.50),
        shot(7.2, 1.2, 1805, kind='freeze', zoom=1.10, push=0.16, cx=0.52, cy=0.50),
        # room 15: the trapdoor, the roll, the white wall
        shot(8.4, 1.2, 1848, [(1.2, 0.78)], zoom=1.12, push=0.05, cx=0.50, cy=0.50),
        shot(9.6, 1.6, 1896, [(1.6, 0.52)], zoom=1.20, push=0.05, cx=0.50, cy=0.50),
        shot(11.2, 2.0, 1932, [(2.0, 0.62)], zoom=1.14, push=0.05, cx=0.50, cy=0.50),
        # freeze on the gravity roll
        shot(13.2, 1.2, 1941, kind='freeze', zoom=1.08, push=0.18, cx=0.50, cy=0.50),
        # results card: YOU FOUND THE WAY OUT 15/15 1:05.8 new best
        shot(14.4, 5.6, 1968, [(5.6, 0.22)], zoom=1.52, push=0.16, cx=0.53, cy=0.50, pulse=False),
        # end card background: replay the ceiling walk
        shot(20.4, 3.6, 1652, [(3.6, 0.50)], zoom=1.06, push=0.03, cx=0.50, cy=0.50, pulse=False),
    ],
    texts=[
        dict(t0=1.6, t1=3.2, y=2700, anim='pop', lines=['bro did NOT', 'touch the floor'], size=168, hl=(1,)),
        dict(t0=3.2, t1=4.2, y=2760, anim='punch', lines=['ROOM CLEAR'], size=190, color=WHITE),
        dict(t0=4.4, t1=5.6, y=2700, anim='slide', lines=['upside-down door next'], size=128, font='archivo', color=WHITE),
        dict(t0=5.6, t1=7.2, y=2700, anim='pop', lines=['bro walked straight', 'through the ceiling'], size=158, hl=(1,)),
        dict(t0=7.2, t1=8.4, y=2790, anim='punch', lines=['UPSIDE DOWN'], size=200, color=CYAN, stroke=12),
        dict(t0=8.6, t1=9.6, y=2700, anim='slide', lines=['one room left'], size=132, font='archivo'),
        dict(t0=9.6, t1=11.2, y=2700, anim='pop', lines=['the whole room', 'starts to roll'], size=164, hl=(1,)),
        dict(t0=11.4, t1=13.2, y=2700, anim='shake', lines=['WRONG DIMENSION'], size=176, color=CYAN),
        dict(t0=13.2, t1=14.4, y=2790, anim='punch', lines=['GRAVITY: WHO?'], size=186, color=YELLOW),
        dict(t0=14.6, t1=17.4, y=2730, anim='pop', lines=['15 / 15 ROOMS'], size=196, hl=(0,)),
        dict(t0=14.9, t1=17.4, y=3010, anim='slide', lines=['1:05.8  ·  NEW BEST'], size=104, font='archivo', color=WHITE),
        dict(t0=17.4, t1=20.4, y=2730, anim='shake', lines=['bro found the way out'], size=150, hl=(3,)),
    ],
    aura_keys=[(0.0, 0), (0.9, 120), (1.6, 300), (2.3, 650), (3.2, 1050), (4.2, 1250), (5.6, 1500), (7.2, 1950),
               (8.4, 2150), (9.6, 2600), (11.2, 3200), (13.2, 4200), (14.4, 4800), (17.4, 5000), (20.4, 5000)],
    deltas=[dict(t=0.9, text='+120'), dict(t=2.3, text='+350'), dict(t=3.2, text='+400'), dict(t=7.2, text='+450'),
            dict(t=9.6, text='+450'), dict(t=13.2, text='+1000'), dict(t=14.4, text='+600')],
    status=[(0.0, 'wait'), (3.25, 'farm')],
    ribbons={'wait': ('AURA CHECK', (60, 60, 80), WHITE), 'farm': ('AURA FARMING', YELLOW, (16, 14, 20)),
             'lost': ('AURA LOST', RED, WHITE)},
    flashes=[3.2, 7.2, 13.2, 14.4],
    sfx=[(0.0, 'boom', 0.9), (0.4, 'whoosh_big', 0.8), (0.9, 'pop_hi', 0.8), (1.6, 'whoosh', 0.8),
         (2.3, 'tick', 0.8), (3.2, 'boom', 0.8), (3.2, 'chime', 0.8), (4.2, 'whoosh', 0.8), (4.4, 'pop', 0.7),
         (5.6, 'whoosh', 0.8), (7.2, 'boom', 0.75), (7.2, 'clank', 0.7), (8.4, 'whoosh', 0.8), (9.6, 'whoosh_big', 0.9),
         (10.4, 'tick', 0.8), (11.2, 'whoosh_big', 0.9), (12.0, 'tick', 0.8), (13.2, 'boom', 0.9), (13.2, 'clank', 0.8),
         (14.4, 'boom', 0.85), (14.4, 'fanfare', 0.55), (15.0, 'cash', 0.8), (17.4, 'chime', 0.7)],
    verse='“Now faith is confidence in what we hope for and assurance about what we do not see.”',
    verse_ref='Hebrews 11:1',
    end_name='WRONG\nDIMENSION', end_plat='PlayKovo  ·  Arcade Vault',
    end_link='playkovo.com/games/wrong-dimension',
)

# =====================================================================================
# 03  THE VACANCY — the wrong guest call
# =====================================================================================
VACANCY = dict(
    key='the-vacancy-s03', game='THE VACANCY',
    src=dict(dir=os.path.join(ARCADE, 'capture-vacancy', 'frames')),
    bpm=150, root=55, prog=[0, 8, 3, 10],
    total=24.0, end_t=20.4, seed=33,
    bg0=(44, 24, 10), bg1=(14, 8, 6), accent=YELLOW, accent2=RED,
    hook_lines=['bro really said', '“room 8, two nights”'], hook_hl=(1,), hook_y=352, hook_size=166, hook_t1=1.6,
    shots=[
        shot(0.0, 1.2, 1176, [(1.2, 0.25)], zoom=1.35, push=0.05, cx=0.52, cy=0.60),
        shot(1.2, 1.2, 1185, [(1.2, 0.28)], zoom=1.22, push=0.06, cx=0.50, cy=0.55),
        shot(2.4, 1.0, 1190, kind='freeze', zoom=1.30, push=0.12, cx=0.52, cy=0.62),
        shot(3.4, 1.0, 1296, [(1.0, 0.28)], zoom=1.25, push=0.06, cx=0.52, cy=0.58),
        shot(4.4, 1.0, 1300, [(1.0, 0.30)], zoom=1.20, push=0.06, cx=0.50, cy=0.55),
        shot(5.4, 0.8, 1304, kind='freeze', zoom=1.48, push=0.10, cx=0.62, cy=0.64),
        shot(6.2, 1.0, 1496, [(1.0, 0.28)], zoom=1.25, push=0.06, cx=0.52, cy=0.58),
        shot(7.2, 1.0, 1696, [(1.0, 0.28)], zoom=1.25, push=0.06, cx=0.52, cy=0.58),
        shot(8.2, 1.0, 1896, [(1.0, 0.28)], zoom=1.25, push=0.06, cx=0.52, cy=0.58),
        shot(9.2, 1.0, 1900, [(1.0, 0.30)], zoom=1.22, push=0.06, cx=0.52, cy=0.56),
        shot(10.2, 0.8, 1904, kind='freeze', zoom=1.48, push=0.10, cx=0.62, cy=0.64),
        shot(11.0, 2.4, 1944, [(2.4, 0.12)], zoom=1.50, push=0.10, cx=0.52, cy=0.50, pulse=False),
        shot(13.4, 2.4, 1951, [(2.4, 0.10)], zoom=1.58, push=0.06, cx=0.52, cy=0.50, pulse=False),
        shot(15.8, 4.6, 1955, kind='freeze', zoom=1.48, push=0.20, cx=0.52, cy=0.50),
        shot(20.4, 3.6, 1178, [(3.6, 0.22)], zoom=1.10, push=0.04, cx=0.52, cy=0.56, pulse=False),
    ],
    texts=[
        dict(t0=1.2, t1=2.4, y=2700, anim='pop', lines=['room 8 is', 'ALREADY TAKEN'], size=166, hl=(1,)),
        dict(t0=2.4, t1=3.4, y=2760, anim='punch', lines=['“book says no.”'], size=178, color=WHITE),
        dict(t0=3.4, t1=4.4, y=2700, anim='slide', lines=['next guest. same energy.'], size=122, font='archivo'),
        dict(t0=4.4, t1=5.4, y=2700, anim='pop', lines=['bro checked the book'], size=156, hl=(1,)),
        dict(t0=5.4, t1=6.2, y=2790, anim='punch', lines=['TURNED AWAY'], size=200, color=YELLOW),
        dict(t0=6.2, t1=7.2, y=2700, anim='pop', lines=['1:26 AM. room 8?', 'no.'], size=156, hl=(1,)),
        dict(t0=7.2, t1=8.2, y=2700, anim='pop', lines=['room 6? two nights?', 'no.'], size=156, hl=(1,)),
        dict(t0=8.2, t1=9.2, y=2700, anim='pop', lines=['room 7? two nights?', 'no.'], size=156, hl=(1,)),
        dict(t0=9.2, t1=10.2, y=2700, anim='slide', lines=['12 for 12 calls'], size=180, hl=(0,)),
        dict(t0=10.2, t1=11.0, y=2790, anim='punch', lines=['A CLEAN NIGHT'], size=196, color=YELLOW),
        dict(t0=11.4, t1=13.4, y=2700, anim='pop', lines=['bro read every guest', 'like a book'], size=156, hl=(3,)),
        dict(t0=13.6, t1=15.8, y=2700, anim='slide', lines=['4,200 points  ·  12 / 12'], size=112, font='archivo', color=WHITE),
        dict(t0=16.0, t1=20.4, y=2700, anim='shake', lines=['front desk: owned'], size=170, hl=(2,)),
    ],
    aura_keys=[(0.0, 1800), (0.6, 1800), (1.6, 2200), (2.4, 2200), (4.4, 2600), (6.2, 2600), (7.2, 3000), (8.2, 3400),
               (9.2, 3800), (10.2, 3800), (11.0, 4000), (12.2, 4200), (20.4, 4200)],
    deltas=[dict(t=1.6, text='+400'), dict(t=4.4, text='+400'), dict(t=7.2, text='+400'), dict(t=8.2, text='+400'),
            dict(t=9.2, text='+400'), dict(t=11.2, text='+200')],
    status=[(0.0, 'wait'), (11.2, 'farm')],
    ribbons={'wait': ('AURA CHECK', (60, 60, 80), WHITE), 'farm': ('AURA FARMING', YELLOW, (16, 14, 20)),
             'lost': ('AURA LOST', RED, WHITE)},
    flashes=[2.4, 5.4, 10.2, 11.0],
    sfx=[(0.0, 'boom', 0.9), (0.3, 'whoosh_big', 0.8), (0.8, 'tick', 0.8), (1.4, 'tick', 0.8), (1.6, 'bell', 0.95),
         (2.4, 'boom', 0.8), (2.4, 'clank', 0.7), (3.4, 'whoosh', 0.8), (4.4, 'bell', 0.9), (5.4, 'boom', 0.75),
         (5.4, 'click', 0.8), (6.2, 'whoosh', 0.8), (7.2, 'bell', 0.9), (8.2, 'bell', 0.9), (9.2, 'bell', 0.9),
         (10.2, 'boom', 0.8), (10.2, 'click', 0.8), (11.0, 'boom', 0.9), (11.0, 'fanfare', 0.55), (12.2, 'cash', 0.8),
         (16.0, 'chime', 0.7)],
    verse='“Do to others as you would have them do to you.”', verse_ref='Luke 6:31',
    end_name='THE\nVACANCY', end_plat='PlayKovo  ·  Arcade Vault', end_link='playkovo.com/games/the-vacancy',
)

# =====================================================================================
# 04  THE LAST CUSTOMER — the 3 AM coffee
# =====================================================================================
CUSTOMER = dict(
    key='last-customer-s04', game='THE LAST CUSTOMER',
    src=dict(dir=os.path.join(ARCADE, 'capture-customer', 'frames')),
    bpm=150, root=53, prog=[0, 8, 3, 10],
    total=22.0, end_t=18.4, seed=44,
    bg0=(14, 30, 34), bg1=(6, 10, 14), accent=(255, 196, 84), accent2=RED,
    hook_lines=['bro really said', '“one coffee. 3 AM.”'], hook_hl=(1,), hook_y=352, hook_size=168, hook_t1=1.6,
    shots=[
        shot(0.0, 1.6, 2850, [(1.6, 0.62)], zoom=1.36, push=0.05, cx=0.45, cy=0.56),
        shot(1.6, 1.6, 2880, [(1.6, 0.72)], zoom=1.22, push=0.06, cx=0.45, cy=0.60),
        shot(3.2, 0.8, 2878, kind='freeze', zoom=1.32, push=0.14, cx=0.45, cy=0.68),
        shot(4.0, 1.6, 2900, [(1.6, 0.78)], zoom=1.15, push=0.06, cx=0.45, cy=0.60),
        shot(5.6, 1.6, 3036, [(1.6, 0.66)], zoom=1.14, push=0.05, cx=0.45, cy=0.58),
        shot(7.2, 1.6, 3068, [(1.6, 0.50)], zoom=1.16, push=0.05, cx=0.45, cy=0.58),
        shot(8.8, 1.0, 3088, kind='freeze', zoom=1.20, push=0.16, cx=0.52, cy=0.50),
        shot(9.8, 2.4, 3104, [(2.4, 0.17)], zoom=1.42, push=0.06, cx=0.52, cy=0.50, pulse=False),
        shot(12.2, 2.4, 3112, [(2.4, 0.14)], zoom=1.55, push=0.05, cx=0.52, cy=0.50, pulse=False),
        shot(14.6, 3.8, 3120, kind='freeze', zoom=1.50, push=0.18, cx=0.52, cy=0.50),
        shot(18.4, 3.6, 3110, [(3.6, 0.15)], zoom=1.20, push=0.04, cx=0.52, cy=0.50, pulse=False),
    ],
    texts=[
        dict(t0=1.6, t1=3.2, y=2700, anim='pop', lines=['3:17 AM. the sign says CLOSED.'], size=118, font='archivo'),
        dict(t0=3.2, t1=4.0, y=2770, anim='punch', lines=['PAID. BAGGED.'], size=190, color=WHITE),
        dict(t0=4.0, t1=5.6, y=2700, anim='pop', lines=['“you never fixed the clock.”'], size=140),
        dict(t0=5.6, t1=7.2, y=2700, anim='pop', lines=['“neither did I.”'], size=176, hl=(2,)),
        dict(t0=7.2, t1=8.8, y=2700, anim='slide', lines=['the glass closes.'], size=150, hl=(2,)),
        dict(t0=8.8, t1=9.8, y=2790, anim='punch', lines=['THE LIGHT ON'], size=200, color=(255, 196, 84)),
        dict(t0=9.8, t1=12.2, y=2700, anim='pop', lines=['bro kept the light on', 'for her'], size=160, hl=(1,)),
        dict(t0=12.2, t1=14.6, y=2700, anim='slide', lines=['served 10  ·  tips $500'], size=118, font='archivo', color=WHITE),
        dict(t0=14.6, t1=18.4, y=2700, anim='shake', lines=['bro really stayed open'], size=156, hl=(0,)),
    ],
    aura_keys=[(0.0, 0), (0.8, -250), (1.6, -500), (3.2, -500), (4.0, -250), (5.6, 150), (7.2, 600), (8.8, 900),
               (9.8, 1200), (12.2, 2600), (14.6, 5000), (16.0, 6000), (18.4, 6000)],
    deltas=[dict(t=0.8, text='-250'), dict(t=1.6, text='-250'), dict(t=4.0, text='+250'), dict(t=5.6, text='+400'),
            dict(t=7.2, text='+450'), dict(t=9.8, text='+300'), dict(t=12.2, text='+1,400'), dict(t=14.6, text='+2,400')],
    status=[(0.0, 'lost'), (9.8, 'farm')],
    ribbons={'wait': ('AURA CHECK', (60, 60, 80), WHITE), 'farm': ('AURA FARMING', YELLOW, (16, 14, 20)),
             'lost': ('AURA LOST', RED, WHITE)},
    flashes=[3.2, 8.8, 9.8, 14.6],
    sfx=[(0.0, 'boom', 0.9), (0.8, 'trombone', 0.45), (3.2, 'boom', 0.8), (3.4, 'cash', 0.9), (4.0, 'chime', 0.7),
         (5.6, 'chime', 0.7), (7.6, 'bell', 0.8), (8.8, 'boom', 0.85), (8.8, 'clank', 0.7), (9.8, 'boom', 0.9),
         (9.8, 'chime_low', 0.8), (12.2, 'cash', 0.9), (14.6, 'boom', 0.9), (14.6, 'fanfare', 0.55), (15.2, 'cash', 0.8),
         (16.4, 'chime', 0.7)],
    verse='“Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up.”',
    verse_ref='Galatians 6:9',
    end_name='THE LAST\nCUSTOMER', end_plat='PlayKovo  ·  Arcade Vault', end_link='playkovo.com/games/the-last-customer',
)

# =====================================================================================
# 06  SCRAP KING — furnace flip
# =====================================================================================
SCRAP = dict(
    key='scrap-king-s06', game='SCRAP KING',
    src=dict(dir=os.path.join(ARCADE, 'capture-scrap', 'frames')),
    bpm=150, root=50, prog=[0, 8, 3, 10],
    total=24.4, end_t=20.8, seed=66,
    bg0=(46, 26, 10), bg1=(14, 9, 6), accent=(255, 176, 48), accent2=(120, 220, 255),
    hook_lines=['bro really said', '“I can fix that”'], hook_hl=(1,), hook_y=352, hook_size=176, hook_t1=1.6,
    shots=[
        shot(0.0, 1.6, 950, [(1.6, 0.35)], zoom=1.35, push=0.05, cx=0.50, cy=0.55),
        shot(1.6, 1.6, 967, [(1.6, 0.37)], zoom=1.22, push=0.06, cx=0.56, cy=0.58),
        shot(3.2, 1.0, 975, kind='freeze', zoom=1.45, push=0.14, cx=0.57, cy=0.62),
        shot(4.2, 2.0, 985, [(2.0, 0.35)], zoom=1.25, push=0.06, cx=0.56, cy=0.58),
        shot(6.2, 2.0, 1006, [(2.0, 0.30)], zoom=1.16, push=0.06, cx=0.50, cy=0.55),
        shot(8.2, 1.0, 990, kind='freeze', zoom=1.70, push=0.08, cx=0.10, cy=0.07),
        shot(9.2, 2.8, 1440, [(2.8, 0.50)], zoom=1.15, push=0.05, cx=0.50, cy=0.50),
        shot(12.0, 2.4, 1470, [(2.4, 0.60)], zoom=1.18, push=0.06, cx=0.50, cy=0.50),
        shot(14.4, 2.6, 1508, [(2.6, 0.15)], zoom=1.45, push=0.08, cx=0.50, cy=0.50, pulse=False),
        shot(17.0, 1.0, 1516, kind='freeze', zoom=1.55, push=0.12, cx=0.50, cy=0.50),
        shot(18.0, 2.8, 1518, [(2.8, 0.11)], zoom=1.62, push=0.05, cx=0.50, cy=0.50, pulse=False),
        shot(20.8, 3.6, 1512, [(3.6, 0.10)], zoom=1.20, push=0.04, cx=0.50, cy=0.50, pulse=False),
    ],
    texts=[
        dict(t0=1.6, t1=3.2, y=2700, anim='pop', lines=['two parts.', 'one new machine.'], size=152, hl=(1,)),
        dict(t0=3.2, t1=4.2, y=2790, anim='punch', lines=['FURNACE +$125'], size=192, color=(255, 176, 48)),
        dict(t0=4.2, t1=6.2, y=2700, anim='pop', lines=['trash → $125'], size=192, hl=(0,)),
        dict(t0=6.2, t1=8.2, y=2700, anim='slide', lines=['bro flipped junk for profit'], size=150, hl=(4,)),
        dict(t0=8.2, t1=9.2, y=2790, anim='punch', lines=['$869. OFF SCRAPS.'], size=176, color=(120, 220, 255)),
        dict(t0=9.2, t1=12.0, y=2700, anim='pop', lines=['five loads later'], size=164),
        dict(t0=12.0, t1=14.4, y=2700, anim='shake', lines=['$1,562. SCRAP KING.'], size=170, hl=(0,)),
        dict(t0=14.4, t1=17.0, y=2700, anim='pop', lines=['bro made the yard'], size=160, hl=(0,)),
        dict(t0=17.0, t1=20.8, y=2700, anim='shake', lines=['“come back tomorrow.”'], size=150),
    ],
    aura_keys=[(0.0, 0), (0.6, 60), (1.6, 125), (2.4, 300), (3.2, 600), (4.2, 600), (6.2, 869), (8.2, 1250), (9.2, 1250),
               (12.0, 1562), (14.4, 2200), (17.0, 3500), (18.4, 5000), (20.8, 5000)],
    deltas=[dict(t=0.8, text='+60'), dict(t=1.6, text='+65'), dict(t=3.2, text='+300'), dict(t=6.2, text='+269'),
            dict(t=8.2, text='+381'), dict(t=12.0, text='+312'), dict(t=14.4, text='+638'), dict(t=17.0, text='+1300'),
            dict(t=18.4, text='+1500')],
    status=[(0.0, 'wait'), (3.25, 'farm')],
    ribbons={'wait': ('AURA CHECK', (60, 60, 80), WHITE), 'farm': ('AURA FARMING', YELLOW, (16, 14, 20)),
             'lost': ('AURA LOST', RED, WHITE)},
    flashes=[3.2, 8.2, 14.4, 17.0],
    sfx=[(0.0, 'boom', 0.9), (0.4, 'whoosh_big', 0.8), (0.8, 'clank', 0.9), (1.6, 'clank', 0.8), (2.4, 'clank', 0.85),
         (3.2, 'boom', 0.9), (3.4, 'cash', 0.95), (4.2, 'whoosh', 0.8), (6.2, 'cash', 0.85), (8.2, 'boom', 0.8),
         (8.2, 'click', 0.8), (9.2, 'cash', 0.9), (12.0, 'whoosh_big', 0.9), (14.4, 'boom', 0.9), (14.4, 'fanfare', 0.6),
         (15.0, 'cash', 0.9), (17.0, 'boom', 0.85), (17.0, 'chime', 0.8), (18.4, 'cash', 0.8)],
    verse='“The horse is made ready for the day of battle, but victory rests with the LORD.”', verse_ref='Proverbs 21:31',
    end_name='SCRAP\nKING', end_plat='Arcade Vault  ·  Free in browser',
    end_link='arcade-vault-rzi4mf.freebuff.site/games/scrap-king',
)

# =====================================================================================
# 01  LAST SECOND: RUSH DELIVERY — the slide + the letter smash
# =====================================================================================
RUSH = dict(
    key='rush-s01', game='LAST SECOND: RUSH DELIVERY',
    src=dict(dir=os.path.join(CAP, 'rush')),
    bpm=150, root=58, prog=[0, 8, 3, 10],
    total=25.6, end_t=22.0, seed=11,
    bg0=(38, 22, 14), bg1=(12, 8, 10), accent=YELLOW, accent2=RED,
    hook_lines=['bro really said', '“slide under it”'], hook_hl=(1,), hook_y=352, hook_size=178, hook_t1=1.6,
    shots=[
        shot(0.0, 1.6, 8, [(1.6, 0.50)], zoom=1.32, push=0.05, cx=0.50, cy=0.56),
        shot(1.6, 1.6, 25, [(1.6, 0.45)], zoom=1.22, push=0.06, cx=0.50, cy=0.55),
        shot(3.2, 1.0, 30, kind='freeze', zoom=1.30, push=0.14, cx=0.50, cy=0.56),
        shot(4.2, 1.2, 56, [(1.2, 0.60)], zoom=1.15, push=0.06, cx=0.50, cy=0.54),
        shot(5.4, 1.6, 74, [(1.6, 0.75)], zoom=1.22, push=0.05, cx=0.50, cy=0.50),
        shot(7.0, 1.6, 122, [(1.6, 0.80)], zoom=1.10, push=0.06, cx=0.50, cy=0.52),
        shot(8.6, 2.0, 152, [(2.0, 1.00)], zoom=1.18, push=0.05, cx=0.50, cy=0.44),
        shot(10.6, 1.0, 166, kind='freeze', zoom=1.46, push=0.12, cx=0.52, cy=0.36),
        shot(11.6, 1.6, 184, [(1.6, 1.20)], zoom=1.12, push=0.06, cx=0.50, cy=0.46),
        shot(13.2, 2.0, 20, [(2.0, 0.70)], zoom=1.55, push=0.06, cx=0.52, cy=0.60),
        shot(15.2, 2.4, 150, [(2.4, 0.85)], zoom=1.42, push=0.06, cx=0.50, cy=0.40),
        shot(17.6, 2.4, 186, [(2.4, 0.45)], zoom=1.24, push=0.08, cx=0.50, cy=0.46),
        shot(20.0, 2.0, 22, [(2.0, 0.30)], zoom=1.50, push=0.06, cx=0.52, cy=0.58),
        shot(22.0, 3.6, 150, [(3.6, 0.16)], zoom=1.18, push=0.04, cx=0.50, cy=0.42, pulse=False),
    ],
    texts=[
        dict(t0=1.6, t1=3.2, y=2700, anim='pop', lines=['slid under it', 'like it’s nothing'], size=160, hl=(1,)),
        dict(t0=3.2, t1=4.2, y=2790, anim='punch', lines=['PERFECT SLIDE +105'], size=156, color=YELLOW),
        dict(t0=4.2, t1=5.4, y=2700, anim='slide', lines=['gate: 0  ·  postie: 1'], size=118, font='archivo'),
        dict(t0=5.4, t1=7.0, y=2700, anim='pop', lines=['one barricade left'], size=152),
        dict(t0=7.0, t1=8.6, y=2700, anim='pop', lines=['bro threw the mail'], size=156, hl=(3,)),
        dict(t0=8.6, t1=10.6, y=2700, anim='punch', lines=['SMASH!', 'DIRECT HIT +$35'], size=176, hl=(1,)),
        dict(t0=10.6, t1=11.6, y=2790, anim='punch', lines=['CHAIN X3 +$100'], size=188, color=YELLOW),
        dict(t0=11.6, t1=13.2, y=2700, anim='slide', lines=['score: +$35  +$35  +$35'], size=114, font='archivo'),
        dict(t0=13.2, t1=15.2, y=2700, anim='pop', lines=['flow X2.0'], size=184, hl=(0,)),
        dict(t0=15.2, t1=17.6, y=2680, anim='pop', lines=['one letter.', 'one barricade.', 'zero problems.'], size=138, gap=0.92, hl=(2,)),
        dict(t0=17.6, t1=20.0, y=2700, anim='shake', lines=['bro runs the block'], size=156, hl=(0,)),
        dict(t0=20.0, t1=22.0, y=2700, anim='punch', lines=['run it back'], size=192, hl=(2,)),
    ],
    aura_keys=[(0.0, 0), (0.8, 105), (1.6, 105), (3.2, 250), (4.2, 250), (5.6, 400), (7.0, 500), (8.8, 700),
               (9.4, 900), (10.0, 1100), (10.6, 1300), (11.2, 1500), (13.2, 1800), (15.2, 2100), (17.6, 2500),
               (20.0, 2800), (22.0, 3000)],
    deltas=[dict(t=0.8, text='+105'), dict(t=3.2, text='+145'), dict(t=5.6, text='+150'), dict(t=7.0, text='+100'),
            dict(t=8.8, text='+200'), dict(t=10.6, text='+200'), dict(t=13.2, text='+300'), dict(t=17.6, text='+400'),
            dict(t=20.0, text='+300')],
    status=[(0.0, 'wait'), (3.2, 'farm')],
    ribbons={'wait': ('AURA CHECK', (60, 60, 80), WHITE), 'farm': ('AURA FARMING', YELLOW, (16, 14, 20)),
             'lost': ('AURA LOST', RED, WHITE)},
    flashes=[3.2, 9.0, 10.6, 15.2],
    sfx=[(0.0, 'boom', 0.9), (0.2, 'whoosh_big', 0.8), (0.8, 'pop_hi', 0.8), (1.6, 'whoosh', 0.8), (3.2, 'boom', 0.85),
         (3.2, 'chime', 0.8), (4.2, 'whoosh', 0.8), (5.4, 'whoosh', 0.8), (7.6, 'paper', 0.9), (8.9, 'boom', 0.9),
         (8.9, 'clank', 0.95), (9.0, 'cash', 0.9), (9.5, 'clank', 0.8), (9.56, 'cash', 0.85), (10.1, 'clank', 0.8),
         (10.16, 'cash', 0.85), (10.6, 'boom', 0.85), (10.6, 'chime', 0.85), (11.2, 'cash', 0.85), (13.2, 'whoosh', 0.8),
         (15.2, 'boom', 0.85), (15.4, 'cash', 0.85), (17.6, 'whoosh', 0.8), (20.0, 'boom', 0.85), (20.0, 'chime', 0.8)],
    verse='“Teach us to number our days, that we may gain a heart of wisdom.”', verse_ref='Psalm 90:12',
    end_name='LAST SECOND:\nRUSH DELIVERY', end_plat='PlayKovo  ·  Arcade Vault',
    end_link='playkovo.com/games/last-second-rush-delivery',
)

# =====================================================================================
# 05  CUSTOMER CHAOS — the runaway cart (AURA LOST)
# =====================================================================================
CC = dict(
    key='customer-chaos-s05', game='CUSTOMER CHAOS',
    src=dict(dir=os.path.join(CAP, 'cc')),
    bpm=150, root=52, prog=[0, 8, 3, 10],
    total=25.6, end_t=22.0, seed=55,
    bg0=(54, 34, 10), bg1=(14, 12, 10), accent=YELLOW, accent2=RED,
    hook_lines=['bro really said', '“I’ll just tidy up”'], hook_hl=(1,), hook_y=352, hook_size=164, hook_t1=1.6,
    shots=[
        shot(0.0, 1.2, 14, [(1.2, 0.55)], zoom=1.30, push=0.05, cx=0.50, cy=0.55),
        shot(1.2, 1.2, 30, [(1.2, 0.62)], zoom=1.18, push=0.06, cx=0.50, cy=0.55),
        shot(2.4, 0.8, 47, kind='freeze', zoom=1.35, push=0.12, cx=0.50, cy=0.55),
        shot(3.2, 1.2, 48, [(1.2, 0.62)], zoom=1.15, push=0.06, cx=0.50, cy=0.54),
        shot(4.4, 1.4, 100, [(1.4, 0.45)], zoom=1.20, push=0.06, cx=0.50, cy=0.52),
        shot(5.8, 0.8, 118, kind='freeze', zoom=1.40, push=0.12, cx=0.50, cy=0.52),
        shot(6.6, 1.4, 136, [(1.4, 0.65)], zoom=1.16, push=0.06, cx=0.50, cy=0.54),
        shot(8.0, 1.4, 200, [(1.4, 0.55)], zoom=1.22, push=0.06, cx=0.50, cy=0.55),
        shot(9.4, 1.2, 228, kind='freeze', zoom=1.50, push=0.16, cx=0.55, cy=0.55),
        shot(10.6, 2.0, 16, [(2.0, 0.50)], zoom=1.45, push=0.06, cx=0.52, cy=0.55),
        shot(12.6, 2.0, 110, [(2.0, 0.35)], zoom=1.50, push=0.06, cx=0.50, cy=0.50),
        shot(14.6, 2.0, 212, [(2.0, 0.45)], zoom=1.45, push=0.06, cx=0.52, cy=0.55),
        shot(16.6, 2.4, 66, [(2.4, 0.40)], zoom=1.35, push=0.06, cx=0.50, cy=0.52),
        shot(19.0, 1.2, 226, [(1.2, 0.25)], zoom=1.50, push=0.08, cx=0.55, cy=0.55),
        shot(20.2, 1.8, 228, kind='freeze', zoom=1.55, push=0.15, cx=0.55, cy=0.55),
        shot(22.0, 3.6, 130, [(3.6, 0.35)], zoom=1.12, push=0.04, cx=0.50, cy=0.54, pulse=False),
    ],
    texts=[
        dict(t0=1.2, t1=2.4, y=2700, anim='pop', lines=['+$25  cart returned'], size=150, hl=(0,)),
        dict(t0=2.4, t1=3.2, y=2790, anim='punch', lines=['BRO IS COOKING'], size=190, color=YELLOW),
        dict(t0=3.2, t1=4.4, y=2700, anim='slide', lines=['freezer aisle. 30 seconds in.'], size=110, font='archivo'),
        dict(t0=4.4, t1=5.8, y=2700, anim='pop', lines=['spill? cleaned.', 'milk? picked up.'], size=140, hl=(1,)),
        dict(t0=5.8, t1=6.6, y=2790, anim='punch', lines=['+$100'], size=210, color=YELLOW),
        dict(t0=6.6, t1=8.0, y=2700, anim='pop', lines=['then the cart came back'], size=140, hl=(3,)),
        dict(t0=8.0, t1=9.4, y=2700, anim='pop', lines=['bro got hit by', 'his OWN cart'], size=156, hl=(1,)),
        dict(t0=9.4, t1=10.6, y=2790, anim='punch', lines=['RUNAWAY CART'], size=196, color=(255, 120, 110)),
        dict(t0=10.6, t1=13.0, y=2700, anim='shake', lines=['-500 AURA'], size=196, color=(255, 120, 110)),
        dict(t0=13.0, t1=16.0, y=2700, anim='pop', lines=['the cart really said', '“karma”'], size=150, hl=(1,)),
        dict(t0=16.0, t1=19.0, y=2700, anim='slide', lines=['cleaned the spill though'], size=146, hl=(2,)),
        dict(t0=19.0, t1=22.0, y=2700, anim='pop', lines=['AURA LOST.', 'still employed.'], size=158, hl=(0,)),
    ],
    aura_keys=[(0.0, 0), (0.8, 60), (1.6, 100), (2.4, 500), (3.2, 500), (4.4, 575), (5.0, 575), (5.8, 700), (6.6, 900),
               (8.0, 1000), (9.0, 1000), (9.6, 400), (10.6, 100), (11.4, -500), (22.0, -500)],
    deltas=[dict(t=0.8, text='+60'), dict(t=1.6, text='+40'), dict(t=2.4, text='+400'), dict(t=4.4, text='+75'),
            dict(t=5.8, text='+125'), dict(t=8.0, text='+200'), dict(t=9.6, text='-600'), dict(t=11.4, text='-600')],
    status=[(0.0, 'wait'), (2.4, 'farm'), (9.6, 'lost')],
    ribbons={'wait': ('AURA CHECK', (60, 60, 80), WHITE), 'farm': ('AURA FARMING', YELLOW, (16, 14, 20)),
             'lost': ('AURA LOST', RED, WHITE)},
    flashes=[2.4, 5.8, 9.6, 11.4],
    sfx=[(0.0, 'boom', 0.9), (0.8, 'pop_hi', 0.8), (1.6, 'cash', 0.85), (2.4, 'boom', 0.85), (2.4, 'cash', 0.85),
         (3.2, 'whoosh', 0.8), (4.4, 'pop', 0.8), (5.0, 'chime', 0.8), (5.8, 'boom', 0.8), (5.8, 'cash', 0.9),
         (6.6, 'whoosh', 0.8), (7.2, 'tick', 0.85), (7.6, 'tick', 0.85), (8.0, 'whoosh_big', 0.9), (8.8, 'tick', 0.85),
         (9.6, 'boom', 0.95), (9.6, 'clank', 0.9), (9.8, 'trombone', 0.5), (10.6, 'whoosh', 0.8), (11.4, 'boom', 0.9),
         (11.4, 'trombone', 0.5), (13.0, 'chime_low', 0.7), (16.0, 'cash', 0.7), (19.0, 'tick', 0.85), (20.2, 'boom', 0.8)],
    verse='“Many are the plans in a person’s heart, but it is the LORD’s purpose that prevails.”', verse_ref='Proverbs 19:21',
    end_name='CUSTOMER\nCHAOS', end_plat='Arcade Vault  ·  Free in browser',
    end_link='arcade-vault-rzi4mf.freebuff.site/games/customer-chaos',
)

# =====================================================================================
# registry
# =====================================================================================
VIDEOS = {v['key']: v for v in [RUSH, DIM, VACANCY, CUSTOMER, CC, SCRAP]}
