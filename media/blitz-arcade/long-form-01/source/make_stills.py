#!/usr/bin/env python3
"""make_stills.py — the shot list for "AI built my Roblox game" (Blitz Arcade long-form 01).
Every shot is one 4K still (3840x2160). Reveals ("steps") are separate stills; the frame plan
cross-fades consecutive stills over 10 frames, then hard-links the frame list for ffmpeg.

  python3 make_stills.py list                 all still keys and shot times
  python3 make_stills.py render key [key..]   render those stills to stills/<key>.jpg
  python3 make_stills.py all                  render every still (parallel)
  python3 make_stills.py plan                 blends + frames/ symlinks + timeline.json
"""
import json, os, sys, math, functools
from multiprocessing import Pool
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import cards as c

script = json.load(open(os.path.join(HERE, 'script.json')))
CH = {ch['n']: ch for ch in script['chapters']}
STARTS = {ch['n']: ch['start'] for ch in script['chapters']}
TIM = {ch['n']: json.load(open(os.path.join(HERE, 'chapters', ch['slug'], 'voice', 'timing.json'))) for ch in script['chapters']}
def norm(w): return ''.join(ch for ch in w.lower() if ch.isalnum())
def bt(n, i): return (STARTS[n] + TIM[n]['lines'][i]['start'], STARTS[n] + TIM[n]['lines'][i]['end'])
def wt(n, i, tok, nth=1):
    k = 0
    for w in TIM[n]['lines'][i]['words']:
        if norm(w['word']) == tok:
            k += 1
            if k == nth: return STARTS[n] + w['start']
    raise KeyError(f'word {tok!r} #{nth} not in ch{n} beat {i}: {TIM[n]["lines"][i]["text"]}')
def at(n, i, tok, nth=1, off=-0.12): return max(STARTS[n], wt(n, i, tok, nth) + off)

END = 566.0

# ---------------------------------------------------------------- stills
STILLS = {}
def reg(key, fn): STILLS[key] = fn

def _hook(name, **kw): reg(name, functools.partial(c.hook_card, **kw))
def _rows(name, **kw): reg(name, functools.partial(c.rows_card, **kw))
def _num(name, **kw): reg(name, functools.partial(c.num_card, **kw))
def _ch(name, **kw): reg(name, functools.partial(c.ch_card, **kw))
def _photo(name, **kw): reg(name, functools.partial(c.photo_card, **kw))
def _split(name, **kw): reg(name, functools.partial(c.split_card, **kw))
def _note(name, **kw): reg(name, functools.partial(c.note_card, **kw))
def _bump(name, text): reg(name, functools.partial(c.bumper_card, text))

def jump_card(seed=21):
    img = c.snow(c.base('navy'), seed, 55); d = ImageDraw.Draw(img)
    c.kicker(d, 'DECEMBER 23, 2026  ·  ONE DAY, ON ONE PHONE')
    f = c.F('anton', 420)
    d.text((330 * c.S, 430 * c.S), 'v3', font=f, fill=c.CREAM, anchor='mm')
    d.text((1590 * c.S, 430 * c.S), 'v23', font=f, fill=c.AMBER, anchor='mm')
    # hand-drawn arrow between them
    pts = [(640, 470), (760, 400), (900, 450), (1040, 395), (1140, 440)]
    d.line([(x * c.S, y * c.S) for x, y in pts], fill=c.ICE, width=int(22 * c.S), joint='curve')
    d.polygon([(1190 * c.S, 446 * c.S), (1090 * c.S, 370 * c.S), (1105 * c.S, 482 * c.S)], fill=c.ICE)
    f2, sz = c.fit('osw_bd', 92, ['REBUILT FROM v3 TO v23'], 1600)
    c.text(d, (960, 720), 'REBUILT FROM v3 TO v23', f2, c.CREAM, 'ma', 4)
    c.marker(d, 420, 1500, 850, c.AMBER, 14)
    c.tagline(d, 'DESTROY THE VILLAGE  ·  VERSION 23 OF THAT DAY', 1030, c.MUTED, 25)
    return img
def jump_card_b(seed=21):
    img = c.snow(c.base('navy'), seed, 55); d = ImageDraw.Draw(img)
    c.kicker(d, 'DECEMBER 23, 2026  ·  ONE DAY, ON ONE PHONE')
    f = c.F('anton', 420)
    d.text((330 * c.S, 430 * c.S), 'v3', font=f, fill=c.CREAM, anchor='mm')
    d.text((1590 * c.S, 430 * c.S), 'v23', font=f, fill=c.AMBER, anchor='mm')
    pts = [(640, 470), (760, 400), (900, 450), (1040, 395), (1140, 440)]
    d.line([(x * c.S, y * c.S) for x, y in pts], fill=c.ICE, width=int(22 * c.S), joint='curve')
    d.polygon([(1190 * c.S, 446 * c.S), (1090 * c.S, 370 * c.S), (1105 * c.S, 482 * c.S)], fill=c.ICE)
    f2, sz = c.fit('osw_bd', 92, ['REBUILT FROM v3 TO v23'], 1600)
    c.text(d, (960, 720), 'REBUILT FROM v3 TO v23', f2, c.CREAM, 'ma', 4)
    c.marker(d, 420, 1500, 850, c.AMBER, 14)
    c.tagline(d, 'DESTROY THE VILLAGE  ·  VERSION 23 OF THAT DAY', 1030, c.MUTED, 25)
    return img
reg('c3_jump', jump_card_b)

# ================================================================ CH1  0:00
_ch('c1_hook_ch', num='01', title='x', seed=1)  # placeholder unused
_hook('c1_hook', lines=['CAN A 15-YEAR-OLD', 'MAKE A ROBLOX GAME', 'THAT MAKES MONEY?'], hi=[2], seed=101, size=172, kicker_s='BLITZ ARCADE  ·  LONG-FORM 01')
_hook('c1_q', lines=['THE QUESTION', 'THIS VIDEO HAS', 'TO ANSWER.'], hi=[1], seed=102, size=180)
_hook('c1_cb', lines=['CLICKBAIT?', 'A JOKE?', 'OR BOTH?'], hi=[2], seed=103, size=210, kicker_s='FAIR QUESTION')
_photo('c1_game', key='t2', headline=['DESTROY THE VILLAGE', 'LIVE ON ROBLOX  ·  VERSION 147'], lines=['Destroy The Village! Snowball Race'], seed=104, size=128, kicker_s=c.TAG_REAL)
_num('c1_maker_a', big='15', label='THE MAKER', seed=105, kicker_s='WHO MADE IT')
_num('c1_maker_b', big='15', label='THE MAKER', rows=['NO COMPUTER.  ·  ONLY A PHONE.'], seed=105, kicker_s='WHO MADE IT')
_hook('c1_chats', lines=['BUILT BY TALKING', 'TO CLOUD AI CHATS.'], hi=[1], seed=106, size=172, kicker_s='HOW IT WAS MADE')
reg('c1_road', functools.partial(c.roadmap_card, seed=107))
_hook('c1_ans', lines=['THE ANSWER IS NOT', 'THE ONE A THUMBNAIL', 'WOULD GIVE YOU.'], hi=[2], seed=108, size=164)
_bump('c1_next', 'NEXT  ·  01  THE IDEA')

# ================================================================ CH2  0:39
_ch('c2_ch', num='01', title='The idea', sub='A snowball, a hill, a village.', seed=201)
_photo('c2_roll', key='t0', lines=['You roll it.'], seed=202, rot=-1.1)
_photo('c2_big', key='t0', lines=['It gets bigger.'], seed=202, rot=-1.1)
_photo('c2_down', key='t0', lines=['It rolls down.'], seed=202, rot=-1.1)
_photo('c2_smash', key='t0', lines=['And it smashes the village.'], seed=202, rot=-1.1)
_split('c2_one', lines=['ONE GIANT', 'SNOWBALL.', 'ONE HILL.', 'ONE VILLAGE.'], key='t1', seed=203, hi=[3], size=116)
_num('c2_coins', big='COINS', label='COME IN AS YOU SMASH', seed=204, kicker_s='THE LOOP', big_size=330)
_hook('c2_streak', lines=['A STREAK BUILDS', 'WHILE YOU KEEP GOING.'], hi=[1], seed=205, size=164, kicker_s='THE LOOP')
_hook('c2_upg_a', lines=['SPEND THE COINS', 'ON UPGRADES.'], hi=[1], seed=206, size=180)
_hook('c2_upg_b', lines=['THE NEXT ROLL', 'HITS HARDER.'], hi=[1], seed=207, size=190, mid='than the last one')
reg('c2_loop', functools.partial(c.loop_card, seed=208))
_hook('c2_first', lines=['ANYONE KNOWS', 'WHAT TO DO', 'IN THE FIRST SECOND.'], hi=[2], seed=209, size=164)
_hook('c2_easy', lines=['EASY ON PAPER.'], seed=210, size=250)
_hook('c2_hard', lines=['THEN YOU TRY', 'TO BUILD IT.'], hi=[1], seed=211, size=200)
_photo('c2_page', key='t4', headline=['DESTROY THE VILLAGE!', 'SNOWBALL RACE'], lines=['That is what the Roblox page calls it. Same game.'], seed=212, size=104)
_rows('c2_phone_a', kicker_s='THE WHOLE IDEA', rows=['A SNOWBALL.', 'A HILL.', 'A VILLAGE.'], n_show=3, seed=213, size=150)
_rows('c2_phone_b', kicker_s='THE WHOLE IDEA', rows=['A SNOWBALL.', 'A HILL.', 'A VILLAGE.', 'A PHONE.'], n_show=4, hi=[3], seed=213, size=136, tag='NOBODY EXPECTED THE PHONE TO BUILD IT')

# ================================================================ CH3  1:37
_ch('c3_ch', num='02', title='Building it', sub='One phone. One chat per pass.', seed=301)
_rows('c3_no1', kicker_s='THE PART NOBODY BELIEVES', rows=['NO COMPUTER.', 'NO LAPTOP.', 'NO STUDIO ON A DESK.'], n_show=1, hi=[0], seed=302, size=150)
_rows('c3_no2', kicker_s='THE PART NOBODY BELIEVES', rows=['NO COMPUTER.', 'NO LAPTOP.', 'NO STUDIO ON A DESK.'], n_show=2, hi=[1], seed=302, size=150)
_rows('c3_no3', kicker_s='THE PART NOBODY BELIEVES', rows=['NO COMPUTER.', 'NO LAPTOP.', 'NO STUDIO ON A DESK.'], n_show=3, hi=[2], seed=302, size=150)
_hook('c3_one', lines=['ONE PHONE.', 'ONE CLOUD AI CHAT.'], hi=[1], seed=303, size=190)
_passes = ['ASK FOR ONE CHANGE.', 'WAIT.', 'OPEN THE GAME ON THE PHONE.', 'TEST IT.', 'FIND WHAT BROKE.', 'GO BACK TO THE CHAT. ASK AGAIN.']
_rows('c3_pass1', kicker_s='HOW ONE PASS WORKS', rows=_passes, n_show=4, seed=304, size=96, num=True)
_rows('c3_pass2', kicker_s='HOW ONE PASS WORKS', rows=_passes, n_show=5, hi=[4], seed=304, size=96, num=True)
_rows('c3_pass3', kicker_s='HOW ONE PASS WORKS', rows=_passes, n_show=6, hi=[5], seed=304, size=96, num=True)
_hook('c3_rule', lines=['ONE CLOUD CHAT PER PASS.', 'ONE JOB AT A TIME.'], hi=[1], seed=305, size=164)
_num('c3_v_a', big='v3', label='DECEMBER 23, 2026', seed=306, kicker_s='ONE DAY, ON A PHONE', big_col=c.CREAM, big_size=520)
# c3_jump registered above
_num('c3_many', big='20+', label='BUILDS IN ONE DAY', rows=['ON ONE PHONE.'], seed=308, kicker_s='DECEMBER 23, 2026')
_hook('c3_some', lines=['SOME PASSES WORKED.', 'SOME DID NOT.'], hi=[1], seed=309, size=174)
_note('c3_bug1', kicker_s='BUG 01  ·  REAL BUG', title=['THE ERROR CARD'], body=['One bad pass gave an error card', 'instead of the game.'], stamp_s='FIXED', seed=310)
_note('c3_bug2', kicker_s='BUG 02  ·  REAL BUG', title=['THE BALL, WEDGED', 'UNDER A ROOF EDGE'], body=['The snowball was wedged under', 'the edge of a roof.'], stamp_s='FIXED', seed=311)
_note('c3_bug3', kicker_s='BUG 03  ·  REAL BUG', title=['COIN TEXT', 'OVER THE TIMER'], body=['The coin text sat right on top', 'of the timer.'], stamp_s='FIXED', seed=312)
_note('c3_fix_a', kicker_s='REAL BUGS. REAL PHONE.', title=['EACH ONE WENT BACK', 'INTO THE CHAT.'], seed=313, kicker_bg=c.NAVY2, title_size=136)
_note('c3_fix_b', kicker_s='REAL BUGS. REAL PHONE.', title=['EACH ONE CAME BACK', 'WITH A FIX.'], seed=313, kicker_bg=c.NAVY2, title_size=136, hi=[1], foot='WHAT ACTUALLY HAPPENED, FROM THE MAKER\'S NOTES')
_hook('c3_magic_a', lines=['NOT ONE', 'MAGIC PROMPT.'], hi=[1], seed=314, size=220)
_hook('c3_magic_b', lines=['A LOT OF', 'SMALL ROUNDS.'], hi=[1], seed=315, size=230)
_hook('c3_nextpass', lines=['THE NEXT PASS', 'MAKES IT BETTER.', 'NOT THE LAST ONE.'], hi=[1], seed=316, size=164)
_num('c3_v147_a', big='147', label='VERSION', seed=317, kicker_s='TODAY, ON ROBLOX', big_col=c.CREAM, big_size=540)
_num('c3_v147_b', big='147', label='THE BIG CONTENT PASS', rows=['LIVE ON ROBLOX.'], seed=317, kicker_s='TODAY, VERSION 147')

# ================================================================ CH4  2:59
_ch('c4_ch', num='03', title='Art and\n3D models', sub='Real parts. Real UI. No flat cut-outs.', seed=401)
_hook('c4_flat_a', lines=['FLAT CUT-OUTS', 'GLUED TO A SCREEN?'], hi=[0], seed=402, size=190, kicker_s='SOME AI GAMES')
_hook('c4_flat_b', lines=['THIS ONE', 'IS NOT THAT.'], hi=[1], seed=403, size=220)
_rows('c4_real1', kicker_s='IN THE PLACE', rows=['REAL 3D PARTS.', 'REAL MODELS.', 'REAL GEOMETRY.', 'REAL UI.'], n_show=1, hi=[0], seed=404, size=150)
_rows('c4_real2', kicker_s='IN THE PLACE', rows=['REAL 3D PARTS.', 'REAL MODELS.', 'REAL GEOMETRY.', 'REAL UI.'], n_show=2, hi=[1], seed=404, size=150)
_rows('c4_real3', kicker_s='IN THE PLACE', rows=['REAL 3D PARTS.', 'REAL MODELS.', 'REAL GEOMETRY.', 'REAL UI.'], n_show=3, hi=[2], seed=404, size=150)
_rows('c4_real4', kicker_s='IN THE PLACE', rows=['REAL 3D PARTS.', 'REAL MODELS.', 'REAL GEOMETRY.', 'REAL UI.'], n_show=4, hi=[3], seed=404, size=150)
_split('c4_ball', lines=['A REAL', 'ROUND BALL', 'IN A 3D WORLD.'], key='t0', crop=(230, 172, 590, 374), seed=405, hi=[2], size=132, rot=-1.4, caption='The houses it hits are in the same world.')
_photo('c4_look_a', key='t3', headline=['REAL PICTURES', 'FROM THE ROBLOX PAGE'], lines=['The images the maker put on the game\'s page.'], seed=406, size=92)
_photo('c4_look_b', key='t3', headline=['REAL PICTURES', 'FROM THE ROBLOX PAGE'], lines=['Not live gameplay footage.'], seed=406, size=92)
_photo('c4_snow_a', key='t4', headline='SNOW. A LONG HILL.', lines=[], seed=407, size=112)
_photo('c4_snow_b', key='t4', headline='SNOW. A LONG HILL.', lines=['A giant snowball with wooden planks stuck in it.'], seed=407, size=112)
_photo('c4_vill_a', key='t0', headline='A VILLAGE OF SMALL HOUSES.', lines=[], seed=408, size=92)
_photo('c4_vill_b', key='t0', headline='A VILLAGE OF SMALL HOUSES.', lines=['Red roofs. Blue roofs. A tower.'], seed=408, size=92)
_photo('c4_vill_c', key='t0', headline='A VILLAGE OF SMALL HOUSES.', lines=['Red roofs. Blue roofs. A tower. Trees with lights.'], seed=408, size=92)
_photo('c4_fly', key='t2', headline='HOUSES, FLYING THROUGH THE AIR.', lines=['Another real picture from the game\'s page.'], seed=409, size=92)
_photo('c4_under', key='t2', crop=(120, 162, 600, 432), headline='THE SNOWBALL HAS THE WHOLE VILLAGE UNDER IT.', lines=[], seed=410, size=84)
reg('c4_icon', functools.partial(c.icon_card, lines=['ONE ANGRY', 'SNOWBALL.', 'AND THE VILLAGE.'], hi=[2], seed=411, foot='REAL GAME ICON  ·  ROBLOX  ·  NOT LIVE GAMEPLAY'))
_hook('c4_parts_a', lines=['BUILT FROM PARTS.', 'IN THREE DIMENSIONS.'], hi=[1], seed=412, size=170)
_hook('c4_parts_b', lines=['NO CLIP ART.'], seed=413, size=260)
_hook('c4_parts_c', lines=['NO FLAT CUT-OUTS', 'PRETENDING TO BE A GAME.'], hi=[1], seed=414, size=150)
_num('c4_pass', big='147', label='THE BIG CONTENT PASS', seed=415, kicker_s='VERSION 147', big_col=c.AMBER, big_size=500)
_num('c4_acts_a', big='3 × 8', label='THREE ACTS OF EIGHT DAYS', seed=416, kicker_s='THE CONTENT PASS', big_size=400)
_num('c4_acts_b', big='24', label='DAYS IN ALL', seed=417, kicker_s='3 ACTS × 8 DAYS')
_hook('c4_boss', lines=['BOSS DAYS.'], seed=418, size=270)
_num('c4_balls', big='5', label='UNLOCKABLE BALLS', seed=419, kicker_s='THE CONTENT PASS')
_hook('c4_upg', lines=['UPGRADES.', 'FROM THE COINS YOU EARN.'], hi=[0], seed=420, size=170)
_hook('c4_store_a', lines=['A SMALL', 'OPTIONAL STORE.'], hi=[1], seed=421, size=200)
_hook('c4_store_b', lines=['THERE IF YOU WANT IT.'], seed=422, size=170)
_hook('c4_store_c', lines=['OUT OF THE WAY', 'IF YOU DO NOT.'], hi=[1], seed=423, size=180)
reg('c4_all', functools.partial(c.grid_card, kicker_s='ALL OF IT, IN VERSION 147', items=['3 ACTS × 8 DAYS', 'BOSS DAYS', '5 BALLS', 'UPGRADES', 'STORE', 'REAL 3D PARTS', 'REAL UI'], n_show=7, seed=424, note='Real three-dimensional parts and real UI.'))
_split('c4_lot', lines=['A LOT FOR', 'ONE PHONE.'], key='t3', seed=425, hi=[1], size=170, reverse=True)
_hook('c4_point', lines=['ONE PASS PER CHAT:', 'EACH PASS ADDS', 'ONE THING.'], hi=[2], seed=426, size=150)
_hook('c4_test_a', lines=['NOT HOW IT LOOKS', 'ON A GOOD DAY.'], hi=[1], seed=427, size=180)
_hook('c4_test_b', lines=['WHAT HAPPENS WHEN', 'A STRANGER CLICKS?'], hi=[1], seed=428, size=176)
_bump('c4_next', 'NEXT  ·  04  LAUNCH AND ROBLOX ADS')

# ================================================================ CH5  4:51
_ch('c5_ch', num='04', title='Launch and\nRoblox ads', link=c.URL, seed=501)
_hook('c5_test', lines=['THEN CAME THE TEST:', 'ROBLOX ADS.'], hi=[1], seed=502, size=190)
_num('c5_20a', big='$0.20', label='A DAY', seed=503, kicker_s='THE AD BUDGET', big_size=440)
_hook('c5_20b', lines=['NOT $20.', 'TWENTY CENTS.'], hi=[1], seed=504, size=230)
_num('c5_week', big='$1.40', label='A WEEK', seed=505, kicker_s='THE WHOLE AD BUDGET', rows=['$0.20 a day'], big_col=c.AMBER)
_hook('c5_what', lines=['WHAT $0.20 A DAY', 'BOUGHT:'], hi=[1], seed=506, size=200)
_num('c5_imp', big='1,095', label='IMPRESSIONS', seed=507, kicker_s='ROBLOX ADS  ·  $0.20 A DAY', big_col=c.CREAM)
_num('c5_clk', big='17', label='CLICKS', seed=508, kicker_s='ROBLOX ADS  ·  $0.20 A DAY', big_col=c.CREAM)
_num('c5_play', big='5', label='PLAYS', seed=509, kicker_s='ROBLOX ADS  ·  $0.20 A DAY', big_col=c.AMBER)
_num('c5_ctr', big='1.6%', label='CLICK RATE', seed=510, kicker_s='ROBLOX ADS  ·  $0.20 A DAY', big_col=c.ICE, big_size=460)
_num('c5_cpp', big='$0.04', label='PER PLAY', seed=511, kicker_s='ROBLOX ADS  ·  $0.20 A DAY', rows=['Four cents for every play.'], big_size=440)
for k in (1, 2, 3, 4):
    reg(f'c5_rec{k}', functools.partial(c.ad_recap_card, k, seed=512))
_hook('c5_didwork', lines=['THE AD DID WORK.', 'PEOPLE CLICKED.', 'SOME PLAYED.'], hi=[0], seed=513, size=164)
_hook('c5_notpay', lines=['AT $0.04 A PLAY,', 'IT DOES NOT PAY', 'FOR ANYTHING YET.'], hi=[2], seed=514, size=150)
_num('c5_pause', big='PAUSED', label='ROBLOX ADS', seed=515, kicker_s='TODAY', big_col=c.RED, big_size=440)
_hook('c5_pause2', lines=['PAUSED UNTIL THE GAME', 'PASSES A CHECK ON A PHONE.'], hi=[1], seed=516, size=140)
_hook('c5_end_a', lines=['THE ADS BOUGHT', 'A SMALL, REAL ANSWER.'], hi=[1], seed=517, size=160)
_hook('c5_end_b', lines=['NOT A WIN.'], hi=[0], seed=518, size=270)

# ================================================================ CH6  6:00
_ch('c6_ch', num='05', title='TikTok', sub=None, seed=601)
_hook('c6_not', lines=['NOT DONE YET.'], hi=[0], seed=602, size=280)
_c6rows = ['NO TIKTOK CHAPTER YET.', 'NO VIRAL CLIP.', 'NO VIEW COUNT.', 'NOTHING TO POINT AT.']
for k in (1, 2, 3, 4):
    _rows(f'c6_no{k}', kicker_s='TODAY', rows=_c6rows, n_show=k, hi=[k - 1], seed=603, size=112)
_hook('c6_plan', lines=['WHAT THERE IS:', 'A PLAN.'], hi=[1], seed=604, size=220)
_c6plan = ['MAKE REAL CLIPS FROM THE GAME.', 'POST THEM.', 'KEEP THEM HONEST.']
_rows('c6_p1', kicker_s='THE PLAN', rows=_c6plan, n_show=1, hi=[0], seed=605, size=104, num=True)
_rows('c6_p2', kicker_s='THE PLAN', rows=_c6plan, n_show=2, hi=[1], seed=605, size=104, num=True)
_rows('c6_p3', kicker_s='THE PLAN', rows=_c6plan, n_show=3, hi=[2], seed=605, size=104, num=True, foot='The same honesty as the build.')
_hook('c6_lands', lines=['SEE WHAT LANDS.', 'MAKE MORE OF', 'WHAT LANDS.'], hi=[2], seed=606, size=160)
_hook('c6_unfin', lines=['THE PLAN IS', 'NOT FINISHED.'], hi=[1], seed=607, size=200)
_hook('c6_noprom', lines=['NO PROMISES.', 'NO FAKE HYPE.'], hi=[1], seed=608, size=200)
_hook('c6_show', lines=['WHEN IT IS REAL,', 'IT WILL BE HERE.'], hi=[1], seed=609, size=170)
_hook('c6_score', lines=['TIKTOK SCORE:', 'NOT DONE YET.'], hi=[1], seed=610, size=190)
_bump('c6_next', 'NEXT  ·  06  HOW MUCH IT MADE')

# ================================================================ CH7  6:47
_ch('c7_ch', num='06', title='How much\nit made', seed=701)
_num('c7_made_a', big='$0.00', label='MADE SO FAR', seed=702, kicker_s='DESTROY THE VILLAGE  ·  TODAY', big_size=460)
_num('c7_made_b', big='$0.00', label='MADE SO FAR', rows=['No cash out.'], seed=702, kicker_s='DESTROY THE VILLAGE  ·  TODAY', big_size=460)
_num('c7_made_c', big='$0.00', label='MADE SO FAR', rows=['No cash out.', 'Not one payout.'], seed=702, kicker_s='DESTROY THE VILLAGE  ·  TODAY', big_size=460)
_hook('c7_devex', lines=['ROBLOX PAYS THROUGH', 'A PROGRAM CALLED DevEx.'], hi=[1], seed=703, size=160)
_num('c7_rate', big='$0.0035', label='PER ROBUX', seed=704, kicker_s='THE DevEx RATE', big_size=360, rows=['DevEx pays about $0.0035 for every Robux.'])
_num('c7_1k', big='1,000 ROBUX', label='ABOUT $3.50', seed=705, kicker_s='THE DevEx RATE', big_size=300, big_col=c.CREAM)
_num('c7_100k', big='100,000 ROBUX', label='NEEDED TO CASH OUT', seed=706, kicker_s='THE DevEx RULE', big_size=300, big_col=c.AMBER)
_num('c7_350', big='$350', label='FOR 100,000 ROBUX', seed=707, kicker_s='THE CASH-OUT RULE', rows=['before one cent can leave Roblox'], big_size=440)
_hook('c7_cent', lines=['BEFORE ONE CENT', 'CAN LEAVE ROBLOX.'], hi=[1], seed=708, size=170)
_c7rows = [('VISITS', '10'), ('FAVORITES', '0')]
reg('c7_page_a', functools.partial(c.stat_card, rows=_c7rows, n_show=1, seed=709))
reg('c7_page_b', functools.partial(c.stat_card, rows=_c7rows, n_show=2, seed=709, note='The Roblox page today: 10 visits, 0 favorites.'))
_num('c7_5ads', big='5', label='PLAYS CAME FROM THE ADS', seed=710, kicker_s='THE ONLY PLAYS SO FAR', big_col=c.AMBER)
_hook('c7_nonum', lines=['NOT A SMALL NUMBER.', 'THERE IS NO', 'NUMBER YET.'], hi=[2], seed=711, size=160)
_hook('c7_end', lines=['NOTHING CASHED OUT.', 'BECAUSE NOTHING', 'CAN BE. YET.'], hi=[2], seed=712, size=170)

# ================================================================ CH8  7:40
_ch('c8_ch', num='07', title='Was it\nworth it', seed=801)
_hook('c8_real', lines=['THE REAL ANSWER.', 'NOT THE THUMBNAIL ANSWER.'], hi=[0], seed=802, size=150)
_hook('c8_mon_a', lines=['IF WORTH', 'MEANS MONEY:'], seed=803, size=200)
_hook('c8_mon_b', lines=['NO.', 'NOT YET.'], hi=[0], seed=804, size=260)
_c8mon = ['$0.20 a day.', '5 plays.', 'No cash out.', '100,000 Robux to go.']
for k in (1, 2, 3, 4):
    _rows(f'c8_mon{k}', kicker_s='IF WORTH MEANS MONEY', rows=_c8mon, n_show=k, hi=[k - 1], seed=805, size=112, num=True)
_hook('c8_mmg_a', lines=['A MONEY-MAKING GAME?'], seed=806, size=170)
_hook('c8_mmg_b', lines=['NOT YET.', 'NOT CLOSE.'], hi=[0], seed=807, size=240)
_photo('c8_live_a', key='t2', headline=['IF WORTH MEANS THE GAME:', 'IT IS REAL.'], lines=[], seed=808, size=92)
_photo('c8_live_b', key='t2', headline=['IF WORTH MEANS THE GAME:', 'IT IS REAL.'], lines=['Live on Roblox. Version 147.'], seed=808, size=92)
_c8items = ['3 ACTS × 8 DAYS', 'BOSS DAYS', '5 BALLS', 'UPGRADES', 'STORE', 'REAL 3D PARTS', 'REAL UI']
for k in range(1, 8):
    reg(f'c8_grid{k}', functools.partial(c.grid_card, kicker_s='IF WORTH MEANS THE GAME  ·  VERSION 147', items=_c8items, n_show=k, seed=809, note=None if k < 7 else 'Real parts in three dimensions. Real UI.'))
_hook('c8_built_a', lines=['BUILT BY A', '15-YEAR-OLD.', 'ON A PHONE.'], hi=[1], seed=810, size=180)
_hook('c8_built_b', lines=['BUILT BY A', '15-YEAR-OLD.', 'ON A PHONE.'], hi=[1], seed=810, size=180, mid='Cloud AI chats. One pass at a time.')
_hook('c8_weak', lines=['WHAT IS', 'STILL WEAK?'], hi=[1], seed=811, size=240, mid='A highlight reel would leave this part out.')
_c8weak = ['NOBODY IS REALLY PLAYING YET.', '5 PLAYS FROM THE ADS.', '10 VISITS ON THE PAGE.', '0 FAVORITES.']
for k in (1, 2, 3, 4):
    _rows(f'c8_weak{k}', kicker_s='WHAT IS STILL WEAK', rows=_c8weak, n_show=k, hi=[k - 1] if k == 1 else [0], seed=812, size=104)
_rows('c8_weak5', kicker_s='WHAT IS STILL WEAK', rows=['ADS: PAUSED.', 'TIKTOK: NOT DONE.'], n_show=1, hi=[0], seed=813, size=140)
_rows('c8_weak6', kicker_s='WHAT IS STILL WEAK', rows=['ADS: PAUSED.', 'TIKTOK: NOT DONE.'], n_show=2, hi=[1], seed=813, size=140)
_hook('c8_young', lines=['REBUILT AGAIN AND AGAIN', 'IN ONE DAY. STILL YOUNG.', 'IT HAD REAL BUGS.'], hi=[1], seed=814, size=132)
_hook('c8_verd_a', lines=['THE VERDICT:'], seed=815, size=240, kicker_s='07  ·  WAS IT WORTH IT')
_hook('c8_verd_b', lines=['NOT A SUCCESS', 'STORY YET.'], hi=[1], seed=816, size=190)
_hook('c8_verd_c', lines=['NOT A FAILURE', 'EITHER.'], hi=[1], seed=817, size=220)
_hook('c8_start', lines=['A REAL GAME.', 'BUILT BY A KID', 'WITH A PHONE.'], hi=[0], seed=818, size=176, mid='Still at the start.')
_QK = 'THE QUESTION: CAN A 15-YEAR-OLD MAKE A ROBLOX GAME THAT MAKES MONEY?'
_hook('c8_fin_a', lines=['CAN A 15-YEAR-OLD', 'MAKE A ROBLOX GAME', 'THAT MAKES MONEY?'], seed=819, size=170, kicker_s='THE QUESTION, ONE MORE TIME')
_hook('c8_fin_b', lines=['THE GAME IS REAL.'], hi=[0], seed=820, size=260, kicker_s='THE ANSWER TODAY')
_hook('c8_fin_c', lines=['THE MONEY IS', 'NOT THERE YET.'], hi=[1], seed=821, size=190, kicker_s='THE ANSWER TODAY')
_hook('c8_fin_d', lines=['THE STORY', 'IS NOT OVER.'], hi=[1], seed=822, size=210, kicker_s='THE ANSWER TODAY')
reg('c8_end', functools.partial(c.end_card, seed=823))

# ================================================================ SHOT LIST
S = []
def add(t0, t1, key):
    if key not in STILLS: raise KeyError(key)
    S.append((round(float(t0), 3), round(float(t1), 3), key))

# --- CH1 0:00
add(0.00, at(1, 1, 'that'), 'c1_hook')
add(at(1, 1, 'that'), at(1, 2, 'it'), 'c1_q')
add(at(1, 2, 'it'), at(1, 3, 'this'), 'c1_cb')
add(at(1, 3, 'this'), at(1, 4, 'the'), 'c1_game')
add(at(1, 4, 'the'), at(1, 4, 'no'), 'c1_maker_a')
add(at(1, 4, 'no'), at(1, 5, 'the'), 'c1_maker_b')
add(at(1, 5, 'the'), at(1, 6, 'here'), 'c1_chats')
add(at(1, 6, 'here'), at(1, 7, 'and'), 'c1_road')
add(at(1, 7, 'and'), 37.0, 'c1_ans')
add(37.0, 39.00, 'c1_next')
# --- CH2 0:39
add(39.00, at(2, 1, 'you'), 'c2_ch')
add(at(2, 1, 'you'), at(2, 1, 'gets'), 'c2_roll')
add(at(2, 1, 'gets'), at(2, 1, 'rolls'), 'c2_big')
add(at(2, 1, 'rolls'), at(2, 1, 'smashes'), 'c2_down')
add(at(2, 1, 'smashes'), at(2, 2, 'that'), 'c2_smash')
add(at(2, 2, 'that'), at(2, 3, 'coins'), 'c2_one')
add(at(2, 3, 'coins'), at(2, 3, 'a'), 'c2_coins')
add(at(2, 3, 'a'), at(2, 4, 'then'), 'c2_streak')
add(at(2, 4, 'then'), at(2, 4, 'so'), 'c2_upg_a')
add(at(2, 4, 'so'), at(2, 5, 'that'), 'c2_upg_b')
add(at(2, 5, 'that'), at(2, 6, 'and'), 'c2_loop')
add(at(2, 6, 'and'), at(2, 7, 'it'), 'c2_first')
add(at(2, 7, 'it'), at(2, 7, 'then'), 'c2_easy')
add(at(2, 7, 'then'), at(2, 8, 'on'), 'c2_hard')
add(at(2, 8, 'on'), at(2, 9, 'a'), 'c2_page')
add(at(2, 9, 'a'), at(2, 9, 'and'), 'c2_phone_a')
add(at(2, 9, 'and'), 97.00, 'c2_phone_b')
# --- CH3 1:37
add(97.00, 100.2, 'c3_ch')
add(100.2, at(3, 0, 'no', 2), 'c3_no1')
add(at(3, 0, 'no', 2), at(3, 0, 'no', 3), 'c3_no2')
add(at(3, 0, 'no', 3), at(3, 1, 'one'), 'c3_no3')
add(at(3, 1, 'one'), at(3, 2, 'ask'), 'c3_one')
add(at(3, 2, 'ask'), at(3, 2, 'find'), 'c3_pass1')
add(at(3, 2, 'find'), at(3, 2, 'go'), 'c3_pass2')
add(at(3, 2, 'go'), at(3, 3, 'one', 1), 'c3_pass3')
add(at(3, 3, 'one', 1), at(3, 4, 'on'), 'c3_rule')
add(at(3, 4, 'on'), at(3, 5, 'more'), 'c3_v_a')
add(at(3, 5, 'more'), at(3, 6, 'some'), 'c3_jump')
add(at(3, 6, 'some'), at(3, 7, 'one'), 'c3_many')
add(at(3, 7, 'one'), at(3, 8, 'another'), 'c3_some')
add(at(3, 8, 'another'), at(3, 9, 'another'), 'c3_bug1')
add(at(3, 9, 'another'), at(3, 10, 'real'), 'c3_bug2')
add(at(3, 10, 'real'), at(3, 10, 'each'), 'c3_bug3')
add(at(3, 10, 'each'), at(3, 10, 'each', 2), 'c3_fix_a')
add(at(3, 10, 'each', 2), at(3, 11, 'that'), 'c3_fix_b')
add(at(3, 11, 'that'), at(3, 11, 'a'), 'c3_magic_a')
add(at(3, 11, 'a'), at(3, 12, 'and'), 'c3_magic_b')
add(at(3, 12, 'and'), at(3, 13, 'today'), 'c3_nextpass')
add(at(3, 13, 'today'), at(3, 13, 'the', 2), 'c3_v147_a')
add(at(3, 13, 'the', 2), 179.00, 'c3_v147_b')
# --- CH4 2:59
add(179.00, at(4, 1, 'some'), 'c4_ch')
add(at(4, 1, 'some'), at(4, 1, 'this'), 'c4_flat_a')
add(at(4, 1, 'this'), at(4, 2, 'the'), 'c4_flat_b')
add(at(4, 2, 'the'), at(4, 2, 'models', 2), 'c4_real1')
add(at(4, 2, 'models', 2), at(4, 2, 'real', 2), 'c4_real2')
add(at(4, 2, 'real', 2), at(4, 2, 'real', 3), 'c4_real3')
add(at(4, 2, 'real', 3), at(4, 3, 'the'), 'c4_real4')
add(at(4, 3, 'the'), at(4, 4, 'look'), 'c4_ball')
add(at(4, 4, 'look'), at(4, 4, 'not'), 'c4_look_a')
add(at(4, 4, 'not'), at(4, 5, 'snow'), 'c4_look_b')
add(at(4, 5, 'snow'), at(4, 5, 'giant'), 'c4_snow_a')
add(at(4, 5, 'giant'), at(4, 6, 'a'), 'c4_snow_b')
add(at(4, 6, 'a'), at(4, 6, 'red'), 'c4_vill_a')
add(at(4, 6, 'red'), at(4, 6, 'trees'), 'c4_vill_b')
add(at(4, 6, 'trees'), at(4, 7, 'in'), 'c4_vill_c')
add(at(4, 7, 'in'), at(4, 7, 'in', 2), 'c4_fly')
add(at(4, 7, 'in', 2), at(4, 8, 'and'), 'c4_under')
add(at(4, 8, 'and'), at(4, 9, 'that'), 'c4_icon')
add(at(4, 9, 'that'), at(4, 9, 'no'), 'c4_parts_a')
add(at(4, 9, 'no'), at(4, 9, 'no', 2), 'c4_parts_b')
add(at(4, 9, 'no', 2), at(4, 10, 'then'), 'c4_parts_c')
add(at(4, 10, 'then'), at(4, 11, 'three'), 'c4_pass')
add(at(4, 11, 'three'), at(4, 11, 'twentyfour'), 'c4_acts_a')
add(at(4, 11, 'twentyfour'), at(4, 12, 'boss'), 'c4_acts_b')
add(at(4, 12, 'boss'), at(4, 13, 'five'), 'c4_boss')
add(at(4, 13, 'five'), at(4, 14, 'upgrades'), 'c4_balls')
add(at(4, 14, 'upgrades'), at(4, 15, 'and'), 'c4_upg')
add(at(4, 15, 'and'), at(4, 15, 'out'), 'c4_store_a')
add(at(4, 15, 'out'), at(4, 15, 'if', 2), 'c4_store_b')
add(at(4, 15, 'if', 2), at(4, 16, 'all'), 'c4_store_c')
add(at(4, 16, 'all'), at(4, 17, 'that'), 'c4_all')
add(at(4, 17, 'that'), at(4, 17, 'but'), 'c4_lot')
add(at(4, 17, 'but'), at(4, 18, 'the'), 'c4_point')
add(at(4, 18, 'the'), at(4, 18, 'it'), 'c4_test_a')
add(at(4, 18, 'it'), 285.8, 'c4_test_b')
add(285.8, 291.00, 'c4_next')
# --- CH5 4:51
add(291.00, at(5, 1, 'then'), 'c5_ch')
add(at(5, 1, 'then'), at(5, 2, 'the'), 'c5_test')
add(at(5, 2, 'the'), at(5, 2, 'not'), 'c5_20a')
add(at(5, 2, 'not'), at(5, 3, 'that'), 'c5_20b')
add(at(5, 3, 'that'), at(5, 4, 'here'), 'c5_week')
add(at(5, 4, 'here'), at(5, 5, 'one'), 'c5_what')
add(at(5, 5, 'one'), at(5, 6, 'seventeen'), 'c5_imp')
add(at(5, 6, 'seventeen'), at(5, 7, 'five'), 'c5_clk')
add(at(5, 7, 'five'), at(5, 8, 'a'), 'c5_play')
add(at(5, 8, 'a'), at(5, 9, 'four'), 'c5_ctr')
add(at(5, 9, 'four'), at(5, 11, 'read'), 'c5_cpp')
add(at(5, 11, 'read'), at(5, 11, 'one'), 'c5_rec1')
add(at(5, 11, 'one'), at(5, 11, 'seventeen'), 'c5_rec2')
add(at(5, 11, 'seventeen'), at(5, 11, 'five'), 'c5_rec3')
add(at(5, 11, 'five'), at(5, 12, 'so'), 'c5_rec4')
add(at(5, 12, 'so'), at(5, 13, 'but'), 'c5_didwork')
add(at(5, 13, 'but'), at(5, 14, 'and'), 'c5_notpay')
add(at(5, 14, 'and'), at(5, 14, 'they'), 'c5_pause')
add(at(5, 14, 'they'), at(5, 15, 'so'), 'c5_pause2')
add(at(5, 15, 'so'), at(5, 15, 'not'), 'c5_end_a')
add(at(5, 15, 'not'), 360.00, 'c5_end_b')
# --- CH6 6:00
add(360.00, at(6, 1, 'it'), 'c6_ch')
add(at(6, 1, 'it'), at(6, 2, 'there'), 'c6_not')
add(at(6, 2, 'there'), at(6, 2, 'no', 2), 'c6_no1')
add(at(6, 2, 'no', 2), at(6, 2, 'no', 3), 'c6_no2')
add(at(6, 2, 'no', 3), at(6, 2, 'nothing'), 'c6_no3')
add(at(6, 2, 'nothing'), at(6, 3, 'what'), 'c6_no4')
add(at(6, 3, 'what'), at(6, 4, 'make'), 'c6_plan')
add(at(6, 4, 'make'), at(6, 4, 'post'), 'c6_p1')
add(at(6, 4, 'post'), at(6, 4, 'keep'), 'c6_p2')
add(at(6, 4, 'keep'), at(6, 5, 'see'), 'c6_p3')
add(at(6, 5, 'see'), at(6, 6, 'that'), 'c6_lands')
add(at(6, 6, 'that'), at(6, 7, 'no'), 'c6_unfin')
add(at(6, 7, 'no'), at(6, 8, 'when'), 'c6_noprom')
add(at(6, 8, 'when'), at(6, 9, 'today'), 'c6_show')
add(at(6, 9, 'today'), 404.6, 'c6_score')
add(404.6, 407.00, 'c6_next')
# --- CH7 6:47
add(407.00, at(7, 1, 'today'), 'c7_ch')
add(at(7, 1, 'today'), at(7, 2, 'no'), 'c7_made_a')
add(at(7, 2, 'no'), at(7, 2, 'not'), 'c7_made_b')
add(at(7, 2, 'not'), at(7, 3, 'roblox'), 'c7_made_c')
add(at(7, 3, 'roblox'), at(7, 4, 'devex'), 'c7_devex')
add(at(7, 4, 'devex'), at(7, 5, 'a'), 'c7_rate')
add(at(7, 5, 'a'), at(7, 6, 'and'), 'c7_1k')
add(at(7, 6, 'and'), at(7, 7, 'that'), 'c7_100k')
add(at(7, 7, 'that'), at(7, 8, 'the'), 'c7_350')
add(at(7, 8, 'the'), at(7, 8, 'ten'), 'c7_cent')
add(at(7, 8, 'ten'), at(7, 8, 'zero'), 'c7_page_a')
add(at(7, 8, 'zero'), at(7, 9, 'five'), 'c7_page_b')
add(at(7, 9, 'five'), at(7, 10, 'so'), 'c7_5ads')
add(at(7, 10, 'so'), at(7, 11, 'nothing'), 'c7_nonum')
add(at(7, 11, 'nothing'), 460.00, 'c7_end')
# --- CH8 7:40
add(460.00, at(8, 1, 'here'), 'c8_ch')
add(at(8, 1, 'here'), at(8, 2, 'if'), 'c8_real')
add(at(8, 2, 'if'), at(8, 2, 'no'), 'c8_mon_a')
add(at(8, 2, 'no'), at(8, 3, 'twenty'), 'c8_mon_b')
add(at(8, 3, 'twenty'), at(8, 3, 'five'), 'c8_mon1')
add(at(8, 3, 'five'), at(8, 3, 'no'), 'c8_mon2')
add(at(8, 3, 'no'), at(8, 3, 'and'), 'c8_mon3')
add(at(8, 3, 'and'), at(8, 4, 'if'), 'c8_mon4')
add(at(8, 4, 'if'), at(8, 4, 'not'), 'c8_mmg_a')
add(at(8, 4, 'not'), at(8, 5, 'if'), 'c8_mmg_b')
add(at(8, 5, 'if'), at(8, 5, 'it'), 'c8_live_a')
add(at(8, 5, 'it'), at(8, 6, 'three'), 'c8_live_b')
add(at(8, 6, 'three'), at(8, 6, 'boss'), 'c8_grid1')
add(at(8, 6, 'boss'), at(8, 6, 'five'), 'c8_grid2')
add(at(8, 6, 'five'), at(8, 6, 'upgrades'), 'c8_grid3')
add(at(8, 6, 'upgrades'), at(8, 6, 'a'), 'c8_grid4')
add(at(8, 6, 'a'), at(8, 6, 'real'), 'c8_grid5')
add(at(8, 6, 'real'), at(8, 6, 'ui'), 'c8_grid6')
add(at(8, 6, 'ui'), at(8, 7, 'built'), 'c8_grid7')
add(at(8, 7, 'built'), at(8, 7, 'with'), 'c8_built_a')
add(at(8, 7, 'with'), at(8, 8, 'what'), 'c8_built_b')
add(at(8, 8, 'what'), at(8, 9, 'nobody'), 'c8_weak')
add(at(8, 9, 'nobody'), at(8, 9, 'five'), 'c8_weak1')
add(at(8, 9, 'five'), at(8, 9, 'ten'), 'c8_weak2')
add(at(8, 9, 'ten'), at(8, 9, 'zero'), 'c8_weak3')
add(at(8, 9, 'zero'), at(8, 10, 'the'), 'c8_weak4')
add(at(8, 10, 'the'), at(8, 10, 'tiktok'), 'c8_weak5')
add(at(8, 10, 'tiktok'), at(8, 11, 'and'), 'c8_weak6')
add(at(8, 11, 'and'), at(8, 12, 'so'), 'c8_young')
add(at(8, 12, 'so'), at(8, 12, 'not'), 'c8_verd_a')
add(at(8, 12, 'not'), at(8, 12, 'not', 2), 'c8_verd_b')
add(at(8, 12, 'not', 2), at(8, 13, 'it'), 'c8_verd_c')
add(at(8, 13, 'it'), at(8, 14, 'so'), 'c8_start')
add(at(8, 14, 'so'), at(8, 14, 'the', 2), 'c8_fin_a')
add(at(8, 14, 'the', 2), at(8, 14, 'the', 3), 'c8_fin_b')
add(at(8, 14, 'the', 3), at(8, 14, 'the', 4), 'c8_fin_c')
add(at(8, 14, 'the', 4), at(8, 15, 'play'), 'c8_fin_d')
add(at(8, 15, 'play'), END, 'c8_end')

# drop unused placeholder
STILLS.pop('c1_hook_ch', None)

def check_plan():
    errs = []
    for i, (a, b, k) in enumerate(S):
        if b - a < 0.45: errs.append(f'short shot {k}: {b - a:.2f}s at {a}')
        if i and abs(a - S[i - 1][1]) > 1e-6: errs.append(f'gap/overlap before {k}: {S[i - 1][1]} vs {a}')
    if S[0][0] != 0: errs.append('does not start at 0')
    starts = {ch['start'] for ch in script['chapters']}
    shot_starts = {round(a) for a, _, _ in S}
    for st in starts:
        if st not in shot_starts and st != 0: errs.append(f'no shot starts at chapter start {st}')
    return errs

# ================================================================ commands
STILLDIR = os.path.join(HERE, 'stills')
def render_one(key, quality=95):
    img = STILLS[key]()
    if img.size != (c.W, c.H): raise RuntimeError(f'{key}: wrong size {img.size}')
    p = os.path.join(STILLDIR, key + '.jpg')
    img.save(p, quality=quality, subsampling=0)
    return key

def _work(k): return render_one(k)

def main():
    os.makedirs(STILLDIR, exist_ok=True)
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'list'
    if cmd == 'list':
        errs = check_plan()
        for a, b, k in S: print(f'{a:7.2f} - {b:7.2f}  ({b - a:5.2f}s)  {k}')
        print(f'{len(S)} shots, {len({k for _, _, k in S})} stills, end {S[-1][1]}s')
        for e in errs: print('PLAN ERROR:', e)
        sys.exit(1 if errs else 0)
    elif cmd == 'render':
        for k in sys.argv[2:]: print(render_one(k))
    elif cmd == 'all':
        keys = [k for _, _, k in S]
        with Pool(4) as p:
            for i, k in enumerate(p.imap_unordered(_work, keys)):
                if (i + 1) % 10 == 0: print(f'{i + 1}/{len(keys)}', flush=True)
        print('done', len(keys))
    elif cmd == 'plan':
        plan()

def plan():
    import shutil, time
    from PIL import Image
    errs = check_plan()
    if errs: raise SystemExit('plan errors: ' + '; '.join(errs))
    FPS = 30; TR = 10  # transition length in frames
    keys = [k for _, _, k in S]
    for k in keys:
        if not os.path.exists(os.path.join(STILLDIR, k + '.jpg')): raise SystemExit('missing still ' + k)
    total_frames = int(round(END * FPS))
    cuts = [int(round(b * FPS)) for _, b, _ in S[:-1]]
    # sanity: cut frames must be increasing and leave hold room
    for i in range(1, len(cuts)):
        if cuts[i] - cuts[i - 1] < TR + 2: raise SystemExit(f'cuts too close at {cuts[i - 1]} {cuts[i]}')
    half = TR // 2
    frames_dir = os.path.join(HERE, 'frames')
    if os.path.exists(frames_dir): shutil.rmtree(frames_dir)
    os.makedirs(frames_dir)
    fi = 0
    def link(src):
        nonlocal fi
        os.symlink(os.path.abspath(src), os.path.join(frames_dir, f'f{fi:05d}.jpg')); fi += 1
    prev_image = None
    for i, (t0, t1, k) in enumerate(S):
        img = Image.open(os.path.join(STILLDIR, k + '.jpg')).convert('RGB')
        start_f = 0 if i == 0 else cuts[i - 1] + half
        end_f = total_frames if i == len(S) - 1 else cuts[i] - half
        for _ in range(max(0, end_f - start_f)): link(os.path.join(STILLDIR, k + '.jpg'))
        if i < len(S) - 1:
            nxt_k = S[i + 1][2]
            nxt = Image.open(os.path.join(STILLDIR, nxt_k + '.jpg')).convert('RGB')
            for j in range(TR):
                a = (j + 1) / (TR + 1)
                bl = Image.blend(img, nxt, a)
                p = os.path.join(STILLDIR, f'_b{i:03d}_{j:02d}.jpg')
                bl.save(p, quality=93, subsampling=0)
                link(p)
            prev_image = nxt
        del img
    if fi != total_frames: raise SystemExit(f'frame count {fi} != {total_frames}')
    json.dump({'fps': FPS, 'end': END, 'frames': total_frames, 'shots': [{'t0': a, 't1': b, 'still': k, 'f0': int(round(a * FPS))} for a, b, k in S]}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1)
    print(f'frames {fi} ({END}s at {FPS} fps), {len(S)} shots, cuts {len(cuts)}')

if __name__ == '__main__':
    main()
