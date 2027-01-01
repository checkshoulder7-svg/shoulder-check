# renders the real sound code offline and measures it: pitch, level, decay, clipping
import json,sys,base64
from playwright.sync_api import sync_playwright
import numpy as np
R=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/src/'
js='\n'.join(open(R+f,encoding='utf-8').read() for f in('engine.js','lessons.js','core.js','sound.js'))
T='''
window.run=async(sec,fn)=>{bufs.clear();vo.length=0;ac=new OfflineAudioContext(1,48000*sec|0,48000);Object.defineProperty(ac,'state',{value:'running'});wire(ac);eval(fn);const b=await ac.startRendering();const x=b.getChannelData(0),u=new Uint8Array(x.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(0,u.subarray(i,i+32768));return btoa(s)};
'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required']); g=b.new_page(); g.on('pageerror',lambda e:print('ERR',e))
    g.goto('about:blank'); g.route('http://x.test/',lambda r:r.fulfill(body='<html><body></body></html>',content_type='text/html')); g.goto('http://x.test/')
    g.add_script_tag(content='{const GL={};\n'+js+T+'}')
    def ren(sec,fn): return np.frombuffer(base64.b64decode(g.evaluate('([s,f])=>run(s,f)',[sec,fn])),dtype=np.float32).copy()
    sr=48000
    def pitch(x,f0):
        n=1<<18; w=x[int(.08*sr):int(1.3*sr)]; w=w*np.hanning(len(w)); S=np.abs(np.fft.rfft(w,n)); fr=np.fft.rfftfreq(n,1/sr); best=[]
        for k in(1,2,3):
            m=(fr>k*f0*.965)&(fr<k*f0*1.035); i=np.argmax(S*m); a,b2,c=np.log(S[i-1:i+2]+1e-12); d=.5*(a-c)/(a-2*b2+c); best.append((S[i],(fr[i]+d*(fr[1]))/k))
        return max(best)[1]
    def t60(x,lo,hi):
        from scipy.signal import butter,sosfilt
        y=sosfilt(butter(4,[lo,hi],'band',fs=sr,output='sos'),x); e=np.array([np.sqrt(np.mean(y[i:i+1200]**2))+1e-9 for i in range(0,len(y)-1200,1200)]); d=20*np.log10(e/e[1:6].max()); i0=2; i1=next((i for i in range(4,len(d)) if d[i]<-25),len(d)-1); return -60/((d[i1]-d[i0])/((i1-i0)*1200/sr)) if d[i1]<d[i0] else 99
    print('string fret  cents  peak   rms(.3s)  T60 low / 1-2k / 3-5k')
    for s,f in[(0,0),(0,3),(0,12),(1,0),(1,7),(2,0),(2,5),(3,0),(3,9),(4,0),(4,12),(5,0),(5,5),(5,12),(5,20)]:
        m=[40,45,50,55,59,64][s]+f; hz=440*2**((m-69)/12); x=ren(3.2,f'pl({m},{s},.02,.8)'); print(f'{s} {f:3d}  {1200*np.log2(pitch(x,hz)/hz):+6.2f}  {abs(x).max():.2f}  {np.sqrt(np.mean(x[1000:15400]**2)):.3f}   {t60(x,max(60,hz*.8),hz*1.25):.1f} / {t60(x,1000,2000):.1f} / {t60(x,3000,5000):.1f}')
    for n,sec,fn in[('strum G',3,"strum([3,2,0,0,0,3],{t:.02,ask:1})"),('strum E hard',3,"strum([0,2,2,1,0,0],{t:.02,v:.8,ask:1})"),('knock',.5,"SND=true;knock(0,.02)"),('knock1',.5,"knock(1,.02)"),('chunk',.5,"chunk(.02)"),('chime',2,"chime(67,.02)"),('octave end',2.5,"good(8)")]:
        x=ren(sec,fn); print(f'{n:13s} peak {abs(x).max():.2f} rms {np.sqrt(np.mean(x[:int(.3*sr)]**2)):.3f}')
        if n=='strum G': pass
    t=g.evaluate("()=>{ }"); b.close()
