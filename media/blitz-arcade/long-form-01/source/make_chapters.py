#!/usr/bin/env python3
"""Write one story.json per chapter from script.json, so voice.mjs can voice each chapter on its own."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
script = json.load(open(os.path.join(HERE, 'script.json')))
v = script['voice']
for ch in script['chapters']:
    d = os.path.join(HERE, 'chapters', ch['slug'])
    os.makedirs(d, exist_ok=True)
    story = {
        'channel': script['channel'], 'title': ch['title'], 'fps': 30,
        'voice': {'provider': v['provider'], 'id': v['id']},
        'beats': [{'line': b['line'], 'pause': b.get('pause', 0.4)} for b in ch['beats']],
    }
    json.dump(story, open(os.path.join(d, 'story.json'), 'w'), indent=1)
if '--report' in sys.argv:
    tot = 0
    for ch in script['chapters']:
        d = os.path.join(HERE, 'chapters', ch['slug'], 'voice', 'timing.json')
        if not os.path.exists(d):
            print(ch['slug'], 'no voice'); continue
        t = json.load(open(d))
        nxt = [c['start'] for c in script['chapters'] if c['start'] > ch['start']]
        win = (nxt[0] if nxt else None)
        words = sum(len(l['text'].split()) for l in t['lines'])
        dur = t['duration']
        end = ch['start'] + dur
        slack = (win - end) if win is not None else None
        print(f"{ch['slug']:14s} start {ch['start']:4d}  voice {dur:6.2f}s  ends {end:7.2f}  {'window end %d slack %+.2fs' % (win, slack) if win else 'last chapter'}  words {words}")
        tot += dur
    print('total voice', round(tot, 1), 's; last word ends', round(script['chapters'][-1]['start'] + json.load(open(os.path.join(HERE, 'chapters', script['chapters'][-1]['slug'], 'voice', 'timing.json')))['duration'], 2))
