import sys, os, re, subprocess
A='/workspace/chats/1ff437d6e7d95057e0dcae11/renders/blitzarcade/aura-2026-12-19'
sys.path.insert(0,A)
import aura_lib as L, videos as V
def dec_measure(f):
    out=subprocess.run([L.FF,'-hide_banner','-nostats','-i',f,'-filter_complex','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    s=out[out.rfind('Summary:'):]
    ii=re.findall(r'I:\s+(-?[\d.]+) LUFS',s); pp=re.findall(r'Peak:\s+(-?[\d.]+) dBFS',s)
    return float(ii[-1]), float(pp[-1])
def remux(mp4,wav):
    tmp=mp4+'.tmp.mp4'
    subprocess.run([L.FF,'-y','-hide_banner','-loglevel','error','-i',mp4,'-i',wav,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-movflags','+faststart','-shortest',tmp],check=True)
    os.replace(tmp,mp4)
for k in sys.argv[1:]:
    cfg=V.VIDEOS[k]; wav=L.build_audio(cfg, os.path.join(A,'audio',k)); mp4=os.path.join(A,k+'-short.mp4')
    base=L.load_wav_stereo(wav)
    remux(mp4,wav); i0,p0=dec_measure(mp4); note='no gain'
    if p0>-1.2:
        g=10**((-1.2-p0)/20.0); note='gain %.2f dB'%g
        L.write_wav(wav,(base*g).astype('float32')); remux(mp4,wav); i0,p0=dec_measure(mp4)
    small=os.path.join(A,k+'-upload.mp4'); L.make_small(mp4, small, crf=31, maxrate='4.5M', bufsize='9M')
    i1,p1=dec_measure(small)
    print(k,note,'| main I=%.1f TP=%.1f | upload I=%.1f TP=%.1f | bytes %d %d'%(i0,p0,i1,p1,os.path.getsize(mp4),os.path.getsize(small)),flush=True)
