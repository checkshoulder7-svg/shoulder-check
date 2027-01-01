# plays the app with fingers and checks what comes out of the strings
import sys,threading,http.server
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import serve; from see import page,STATES
from playwright.sync_api import sync_playwright
s=http.server.ThreadingHTTPServer(('127.0.0.1',8127),serve.H); threading.Thread(target=s.serve_forever,daemon=True).start()
LOG='''window.LG=[];{const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(t){const b=this.buffer;LG.push(b.p?Math.round(69+12*Math.log2(this.playbackRate.value*this.context.sampleRate/b.p/440)):'n');LG.t=(LG.t||[]);LG.t.push(t);return o.call(this,t)};const q=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(t){LG.push('o'+Math.round(this.frequency.value));return q.call(this,t)}};'''
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x); c or bad.append(n)
with sync_playwright() as p:
    b,g=page(p,390,844,STATES['eight'],extra=LOG); U='http://127.0.0.1:8127/#'
    notes=lambda:[x for x in g.evaluate('(()=>{const x=[...LG];LG.length=0;return x})()') if isinstance(x,int)]
    def swipe(x1,y,x2,steps=12):
        g.wait_for_timeout(350); c=g.context.new_cdp_session(g); c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x1,'y':y}]})
        for i in range(1,steps+1): c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*i/steps,'y':y}]}); g.wait_for_timeout(12)
        c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(60)
    g.goto(U+'lessons'); g.wait_for_timeout(700); g.evaluate("document.querySelector('.link')&&document.querySelector('[data-do=skip]').click()"); g.wait_for_timeout(200)
    for i,(nm,m) in enumerate(zip('EADGBe',[40,45,50,55,59,64])): g.evaluate(f"document.querySelector('.peg[data-s=\"{i}\"]').scrollIntoView({{block:'center'}})"); notes(); g.locator(f'.peg[data-s="{i}"]').tap(); g.wait_for_timeout(80); n=notes(); ok(f'tuner {nm}',n==[m],n)
    r=g.evaluate("(()=>{const e=document.querySelector('.frets li[data-n=\"3\"]');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.left+30,r.top+r.height/2]})()"); notes()
    for i,m in enumerate([43,48,None,None,62,67]):
        if m is None: continue
        g.touchscreen.tap(r[0]+13+15.6*i,r[1]+(0 if i in(0,5) else 27)); g.wait_for_timeout(90); n=notes(); ok(f'home fret 3 string {6-i}',n==[m],n)
    ok('still on the lessons page',g.evaluate('location.hash') in('#lessons',''),g.evaluate('location.hash'))
    swipe(r[0]-6,r[1]+30,r[0]+110); n=notes(); ok('swipe over fret 3',n==[43,48,53,58,62,67],n)
    swipe(r[0]+110,r[1]+30,r[0]-6); n=notes(); ok('swipe back',n==[67,62,58,53,48,43],n)
    g.wait_for_timeout(400); g.touchscreen.tap(r[0]+52,r[1]); g.wait_for_timeout(400); ok('the dot opens the lesson',g.evaluate('location.hash')=='#lesson-3')
    g.goto(U+'chords'); g.wait_for_timeout(400); notes(); g.locator('[data-do=root][data-i="7"]').tap(); g.wait_for_timeout(120); n=notes(); ok('picking G strums it',n==[43,47,50,55,59,67],n)
    z=g.evaluate("(()=>{const e=document.querySelector('#pane .zone');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.left,r.top+r.height/2,r.right]})()"); notes(); swipe(z[0]+4,z[1],z[2]-4,20); n=notes(); ok('strum zone, down',n==[43,47,50,55,59,67],n)
    swipe(z[2]-4,z[1],z[0]+4,20); n=notes(); ok('strum zone, up',n==[67,59,55,50,47,43],n)
    g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(500); notes(); g.locator('[data-do=root][data-i="0"]').tap(); g.wait_for_timeout(200); n=notes(); ok('C leaves the low E out',n==[48,52,55,60,64],n)
    g.goto(U+'fretboard'); g.wait_for_timeout(400); notes(); q=g.evaluate("(()=>{const s=document.querySelector('#pane .nk');s.scrollIntoView({block:'start'});scrollBy(0,-120);const m=s.getScreenCTM(),f=(x,y)=>{const p=new DOMPoint(x,y).matrixTransform(m);return[p.x,p.y]};return[f(45,21),f(95,52+2.5*48),f(295,52+4.5*48)]})()")
    for (x,y),m in zip(q,[40,48,69]): g.touchscreen.tap(x,y); g.wait_for_timeout(90); n=notes(); ok(f'fretboard {m}',n==[m],n)
    g.goto(U+'slide-rule'); g.wait_for_timeout(400); w=g.evaluate("(()=>{const r=document.querySelector('#ss_').getBoundingClientRect();return[r.left,r.top+r.height/2,r.width/13]})()"); k=lambda:g.locator('#kn').inner_text()
    swipe(w[0]+200,w[1],w[0]+200-2*w[2]); g.wait_for_timeout(250); ok('drag left two: D',k()=='D',k()); ok('table follows',g.locator('#tl h1').inner_text()=='D major'); ok('strip snaps',abs(g.evaluate("new DOMMatrix(getComputedStyle(document.querySelector('#ss_')).transform).m41")+2*w[2])<1.5)
    ok('strip labels',g.evaluate("[...document.querySelectorAll('.rl-s .on')].map(x=>x.textContent).join(' ')")=='D E F♯ G A B C♯ D',g.evaluate("[...document.querySelectorAll('.rl-s .on')].map(x=>x.textContent).join(' ')"))
    swipe(w[0]+60,w[1],w[0]+60+4*w[2]); g.wait_for_timeout(250); ok('drag right four, past C: B♭',k()=='B♭',k()); n=notes(); ok('root sounds on letting go',len(n)>0 and n[-1]%12==10,n)
    g.locator('[data-do=upk]').tap(); g.wait_for_timeout(80); g.locator('[data-do=upk]').tap(); g.wait_for_timeout(80); ok('plus twice: C',k()=='C',k()); g.locator('[data-do=dn]').tap(); g.wait_for_timeout(80); ok('minus: B',k()=='B',k())
    g.locator('[data-do=snd]').first.tap(); g.wait_for_timeout(120); n=notes(); ok('hear the scale',[x-n[0] for x in n]==[0,2,4,5,7,9,11,12],n)
    notes(); g.locator('[data-do=prog]').first.tap(); g.wait_for_timeout(700); a=g.locator('[data-do=prog]').first.inner_text(); ok('progression plays',a=='■' and len(notes())>3,a); g.locator('[data-do=prog]').first.tap(); g.wait_for_timeout(200); ok('and stops',g.evaluate('gt.PL')is None and g.locator('[data-do=prog]').first.inner_text()=='▶')
    g.goto(U+'sequence'); g.wait_for_timeout(400); [g.locator('[data-do=fast]').tap() for _ in range(24)]; ok('tempo',g.locator('#bpm').inner_text().startswith('180'),g.locator('#bpm').inner_text()); g.locator('#bt').select_option('2'); notes(); g.locator('[data-do=seqplay]').tap(); seen=[]
    for _ in range(40):
        g.wait_for_timeout(80); c=g.locator('.chips .on').inner_text()
        if not seen or seen[-1]!=c: seen.append(c)
    ok('sequence walks the chords and loops',[x.split()[-1] for x in seen][:5]==['G','Em','Cmaj7','D7','G'],seen); g.locator('[data-do=seqplay]').tap(); g.wait_for_timeout(250); notes(); g.wait_for_timeout(500); ok('sequence stops',notes()==[] and g.locator('[data-do=seqplay]').inner_text().endswith('Play'))
    g.goto('http://127.0.0.1:8127/manifest.webmanifest'); g.evaluate("localStorage.setItem('gsp1',JSON.stringify({v:1,pass:Object.fromEntries([...Array(31)].map((x,i)=>[i+1,{s:9,o:10,at:1}]))}))"); g.goto(U+'lesson-24'); g.wait_for_timeout(600); g.evaluate("document.querySelector('.blues')?.scrollIntoView({block:'center'})"); g.wait_for_timeout(300); print('blues there',g.evaluate("!!document.querySelector('[data-do=blues]')+' '+gt.LES[23].f.k+' '+!!gt.S.pass[23]+' '+location.hash")); g.locator('[data-do=blues]').tap(); g.wait_for_timeout(400); ok('blues lights the bar',g.evaluate("[...document.querySelectorAll('.blues button')].findIndex(x=>x.classList.contains('at'))")==0); g.locator('[data-do=blues]').tap(); g.wait_for_timeout(100); ok('blues stops',g.evaluate("document.querySelector('.blues .at')")is None)
    notes(); g.locator('#snd').tap(); g.wait_for_timeout(100); ok('sound off',g.locator('#snd').get_attribute('aria-pressed')=='false'); notes(); g.goto(U+'chords'); g.wait_for_timeout(300); g.locator('[data-do=root][data-i="4"]').tap(); g.wait_for_timeout(150); n=notes(); ok('taps are quiet when off',n==[],n); g.locator('.chd .pl').tap(); g.wait_for_timeout(150); n=notes(); ok('Hear it still plays',n==[40,47,52,56,59,64],n)
    print('page errors:',[e for e in g.errs if '404' not in e]); print('FAILED:',bad); b.close()
