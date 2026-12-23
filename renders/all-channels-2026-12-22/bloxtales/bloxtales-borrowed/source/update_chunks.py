import re, os, json
C='/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/bloxtales/_chunks'
T='/workspace/chats/1ff437d6e7d95057e0dcae11/renders/all-channels-2026-12-22/bloxtales/chunks.txt'
TOTAL=627
ch=[]
for f in sorted(os.listdir(C)):
    m=re.match(r'bt_(\d{4})_(\d{4})\.mp4$', f)
    if m and os.path.getsize(os.path.join(C,f))>1000:
        a,b=int(m.group(1)),int(m.group(2)); ch.append((a,b,f,os.path.getsize(os.path.join(C,f))))
done=set()
for a,b,_,_ in ch: done.update(range(a,b))
missing=[]; i=0
while i<TOTAL:
    if i in done: i+=1; continue
    j=i
    while j<TOTAL and j not in done: j+=1
    missing.append((i,j)); i=j
lines=['BloxTales "Borrowed" native 4K chunk ledger (2160x3840, 30 fps, 627 frames total)',
'Chunk files live in renders/all-channels-2026-12-22/bloxtales/_chunks/ (copy) and renders/bloxtales-v42/project/out/chunks/ (working).',
'Chunks are mp4 pieces (H.264 crf 10, no audio). Join in sorted order, then add the soundtrack and mix.',
'','done_frames: %d / %d'%(len(done),TOTAL),'','chunks:']
for a,b,f,s in ch: lines.append('  %s  frames %d-%d (%d frames, %.1f MB)'%(f,a,b-1,b-a,s/1048576))
lines.append(''); lines.append('missing ranges:')
for a,b in missing: lines.append('  frames %d-%d (%d frames)'%(a,b-1,b-a))
open(T,'w').write('\n'.join(lines)+'\n')
print('done',len(done),'chunks',len(ch),'missing',missing)
