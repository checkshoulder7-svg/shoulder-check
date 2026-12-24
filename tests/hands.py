# fingers on the board: snapping overhead and back, turning, pinching, and tapping spaces in both views
import sys
from playwright.sync_api import sync_playwright
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); bad=[]
def ok(c,t): print(('ok   ' if c else 'BAD  ')+t); (None if c else bad.append(t))
FING="""([P,ms])=>new Promise(async done=>{const c=document.getElementById('cv'),ev=(t,id,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x,clientY:y,bubbles:true,pointerType:'touch',isPrimary:id===1}));P.forEach((p,i)=>ev('pointerdown',i+1,p[0],p[1]));const n=Math.max(3,Math.min(14,Math.round(ms/26)));for(let k=1;k<=n;k++){await new Promise(r=>setTimeout(r,ms/n));P.forEach((p,i)=>ev('pointermove',i+1,p[0]+(p[2]-p[0])*k/n,p[1]+(p[3]-p[1])*k/n));window.__mid=__cl.world.tilt}P.forEach((p,i)=>ev('pointerup',i+1,p[2],p[3]));done()})"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=.5,has_touch=True,is_mobile=True); g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
    g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.fill('#nm','Sam'); g.evaluate("__cl.A.solo()"); g.wait_for_selector('[data-a=start]:not([disabled])'); g.wait_for_timeout(400); g.click('[data-a=start]'); g.wait_for_selector('#dock'); g.evaluate("__cl.link.close()"); g.wait_for_timeout(2500)
    g.evaluate("()=>{const S=JSON.parse(JSON.stringify(__cl.S));S.turn=S.players.findIndex(p=>p.id===__cl.you);S.step='roll';S.dues=[];S.claims=[];S.auction=null;__cl.set(S)}"); g.wait_for_timeout(1500)
    wide=W>H; cx=int(W*(.3 if wide else .5)); cy=int(H*(.5 if wide else .46)); st=lambda: g.evaluate("[__cl.world.top,+__cl.world.tilt.toFixed(3),__cl.world.view.p,__cl.world.hand.w,__cl.world.hand.k,document.querySelector('#vw').getAttribute('aria-label'),JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/top/.test(k)))||'null')]")
    drag=lambda P,ms=350: g.evaluate(FING,[P,ms]); half=int(min(330,H*.34)*.5)
    s=st(); ok(not s[0] and s[1]==0,'starts low over the city')
    drag([[cx,cy-40,cx+4,cy-40+int(half*.35)]],500); m=g.evaluate('__mid'); ok(.05<m<.3,f'the view follows the finger ({m:.2f})'); g.wait_for_timeout(1300); s=st(); ok(not s[0] and abs(s[1])<.01,'a small pull springs back')
    drag([[cx,cy-60,cx,cy-60+half]],420); g.wait_for_timeout(1500); s=st(); ok(s[0] and s[1]==1 and abs(s[2]-1.5708)<.01,f'a proper pull down snaps overhead {s[1:3]}'); ok('3D' in s[5] and s[6] is True,'the button and the saved setting follow')
    drag([[cx,cy-60,cx,cy-20]],70); g.wait_for_timeout(1500); s=st(); ok(s[0],'pulling further down stays overhead')
    drag([[cx,cy,cx,cy-46]],80); g.wait_for_timeout(1500); s=st(); ok(not s[0],'a quick flick up comes back')
    g.click('#vw'); g.wait_for_timeout(1500); s=st(); ok(s[0] and s[1]==1,'the button goes overhead'); g.click('#vw'); g.wait_for_timeout(1500); s=st(); ok(not s[0] and s[1]==0,'and back')
    drag([[cx-60,cy,cx+60,cy+6]],300); s=st(); ok(abs(s[3])>.3 and s[1]==0,'a sideways drag turns the board'); g.wait_for_timeout(4300); s=st(); ok(abs(s[3])<.02,'and it drifts back')
    for top in (0,1):
        g.evaluate('t=>__cl.world.setTop(t,true)',top); g.wait_for_timeout(300)
        for i in (0,3,9,12,18,22,27,30,34):
            x,y=g.evaluate("i=>{const w=__cl.world,[x,z,a,b]=w.spot(i),k=i>9&&i<18?-.45:i>0&&i<9?-.3:i>18&&i<27?.3:.35;return w.screen(x+(i>0&&i<9||i>18&&i<27?k:0),.11,z+(i>9&&i<18||i>27?k:0))}",i); hit=g.evaluate("([x,y])=>{const r=document.getElementById('cv').getBoundingClientRect();return __cl.world.pick(x+r.left,y+r.top)}",[x,y])
            if hit!=i: ok(False,f"{'overhead' if top else 'city'} view: tapping {i} found {hit}")
        ok(True,('overhead' if top else 'city')+' view: taps find the right spaces' )
    g.evaluate('__cl.world.setTop(false,true)'); drag([[cx-30,cy,cx-110,cy],[cx+30,cy,cx+110,cy]],400); s=st(); ok(s[4]<.45,f'pinching zooms in ({s[4]:.2f})'); a=g.evaluate('[__cl.world.hand.x,__cl.world.hand.z]'); drag([[cx,cy,cx-70,cy-50]],300); z=g.evaluate('[__cl.world.hand.x,__cl.world.hand.z]'); ok(z[0]>a[0]+.3 and z[1]>a[1]+.3,'then one finger slides the board'); g.wait_for_timeout(8600); s=st(); ok(abs(s[4]-1)<.03,'zoom lets go after a while')
    g.touchscreen.tap(cx,cy); g.wait_for_timeout(500); g.evaluate("__cl.shut()")
    print('errors',errs); b.close()
sys.exit(1 if bad or errs else 0)
