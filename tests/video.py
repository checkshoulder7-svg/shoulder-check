# a pretend YouTube that speaks the player's message format, to check resume, auto-tick and staying on screen
import sys,threading,http.server
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import serve; from see import STATES
from playwright.sync_api import sync_playwright
s=http.server.ThreadingHTTPServer(('127.0.0.1',8131),serve.H); threading.Thread(target=s.serve_forever,daemon=True).start(); bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,x); c or bad.append(n)
YT='''<body style="margin:0;background:#223;color:#9ab;font:20px sans-serif;display:grid;place-items:center;height:100vh"><b id=t></b><script>
const q=new URLSearchParams(location.search);let t=+(q.get('start')||0),st=5,on=0;window.S=(x)=>{st=x;say()};window.J=x=>{t=x;say()};t_=document.getElementById('t');
const say=()=>{t_.textContent=t;if(on)parent.postMessage(JSON.stringify({event:'infoDelivery',info:{currentTime:t,duration:3660,playerState:st}}),'*')};say();
addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.event=='listening'&&!on){on=1;parent.postMessage(JSON.stringify({event:'initialDelivery',info:{duration:3660,currentTime:t,playerState:st}}),'*')}});setInterval(()=>{if(st==1){t+=1;say()}},100)</script>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2); c.route('https://www.youtube.com/**',lambda r:r.fulfill(body=YT,content_type='text/html'))
    g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); g.add_init_script('window.GTEST=1;'); g.goto('http://127.0.0.1:8131/#lesson-1'); g.wait_for_timeout(1500)
    f=lambda:next(x for x in g.frames if 'youtube.com/embed' in x.url); ok('player address',all(k in f().url for k in('enablejsapi=1','playsinline=1','rel=0','origin=http')),f().url); ok('talks to it',g.evaluate('gt.YT.d')==3660)
    f().evaluate('J(600);S(1)'); g.wait_for_timeout(700); ok('stays on screen while playing',g.evaluate("getComputedStyle(document.querySelector('.vid')).position")=='sticky'); g.evaluate('scrollTo(0,1500)'); g.wait_for_timeout(200); r=g.evaluate("document.querySelector('.vid').getBoundingClientRect().top"); ok('sits under the top bar',50<=r<=60,r); g.screenshot(path='/tmp/v1.png')
    f().evaluate('window.MARK=7'); g.fill('#note','hello'); g.wait_for_timeout(900); g.evaluate('gt.draw(1)'); g.wait_for_timeout(200); ok('redrawing the page leaves the video alone',f().evaluate('window.MARK')==7)
    f().evaluate('S(2)'); g.wait_for_timeout(300); ok('lets go when paused',g.evaluate("getComputedStyle(document.querySelector('.vid')).position")!='sticky'); x=g.evaluate('gt.S.pos[1]'); ok('place remembered',600<=x['t']<=640,x)
    g.evaluate("location.hash='lessons'"); g.wait_for_timeout(300); g.evaluate("location.hash='lesson-1'"); g.wait_for_timeout(900); ok('comes back where you stopped','start=6' in f().url,f().url[-12:]); ok('and says so','Picks up at 10:' in g.inner_text('.vcap'),g.inner_text('.vcap')); ok('not ticked yet',not g.is_checked('#seen'))
    f().evaluate('J(3500);S(1)'); g.wait_for_timeout(500); ok('ticks itself near the end',g.is_checked('#seen') and g.get_attribute('[data-id=s-watch]','class')=='y'); f().evaluate('S(2)'); g.wait_for_timeout(200); g.reload(); g.wait_for_timeout(900); ok('after the end it starts over','start=' not in f().url)
    c.set_offline(True); g.evaluate("dispatchEvent(new Event('offline'));location.hash='lesson-1';gt.draw()"); g.evaluate("document.querySelector('#vid').dataset.n='x';gt.draw()"); g.wait_for_timeout(300); ok('offline: picture and a note instead','needs the internet' in g.inner_text('.vid')); g.evaluate('scrollTo(0,0)'); g.screenshot(path='/tmp/v2.png'); print('errors',errs,'FAILED',bad); b.close()
