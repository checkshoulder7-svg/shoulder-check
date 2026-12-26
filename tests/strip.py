# the news strip: one row (one column sideways) however much is going on, on the screen, off the board in the view from above, off everything else, and each mark opens its own front page
import sys, time
from playwright.sync_api import sync_playwright
bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t)
SET="""([n,offer,top])=>{const s=JSON.parse(JSON.stringify(__cl.D)),o=s.players.find(p=>p.id!==__cl.you),N=[{k:'party',g:3,till:8,x:'one'},{k:'strike',who:o.id,till:6,x:'two'},{k:'dark',g:6,till:7,x:'three'},{k:'dark',g:1,till:6,x:'four'},{k:'cheap',till:7,x:'five'},{k:'dark',g:2,till:8,x:'six'},{k:'party',g:5,till:8,x:'seven'}];
o.bot=!offer;s.round=6;s.step='roll';s.turn=s.players.findIndex(p=>p.id===__cl.you);s.news=N.slice(0,n);s.trades=offer?[{id:9,from:__cl.you,to:o.id,give:{cash:100,lots:[],pass:0},get:{cash:0,lots:[],pass:0}}]:[];__cl.shut();__cl.set(s);__cl.world.setTop(top,true)}"""
LOOK="""H=>{const R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)},b=[...document.querySelectorAll('#nw button')],w=innerWidth>innerHeight*1.05,box=b.map(R),all=b.length?[Math.min(...box.map(r=>r[0])),Math.min(...box.map(r=>r[1])),Math.max(...box.map(r=>r[2])),Math.max(...box.map(r=>r[3]))]:null;
const c=[[-H,-H],[H,-H],[-H,H],[H,H]].map(([x,z])=>__cl.world.screen(x,.1,z)),board=[Math.min(...c.map(p=>p[0])),Math.min(...c.map(p=>p[1])),Math.max(...c.map(p=>p[0])),Math.max(...c.map(p=>p[1]))].map(Math.round);const hit=(a,b)=>a&&b[2]>b[0]&&a[0]<b[2]-1&&a[2]>b[0]+1&&a[1]<b[3]-1&&a[3]>b[1]+1;
return {n:b.length,all,board,line:b.length<2||(w?new Set(box.map(r=>r[0])).size<=2:new Set(box.map(r=>r[1])).size===1),off:all&&(all[0]<0||all[1]<0||all[2]>innerWidth||all[3]>innerHeight),onBoard:hit(all,board),on:['#dock','#vw button:not([hidden])','#card>*','.pc'].filter(q=>[...document.querySelectorAll(q)].some(e=>hit(all,R(e)))),cut:b.filter(e=>[...e.children].some(x=>{const r=x.getBoundingClientRect(),q=e.getBoundingClientRect();return r.width&&(r.right>q.right+1||r.left<q.left-1)})).length,names:b.map(e=>e.getAttribute('aria-label'))}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
    H=5.9 # half the board: HALF + T in plan.js
    for w,h,players in ((390,844,4),(360,640,4),(412,915,2),(320,568,6),(360,740,6),(844,390,4),(667,375,6),(932,430,2)):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda x:E.append(str(x)[:200])); g.goto('http://localhost:8123/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.wait_for_timeout(500); g.fill('#nm','Ann'); g.evaluate('document.activeElement.blur()')
        tap=lambda q: g.evaluate("q=>document.querySelector(q).click()",q); tap('[data-a=solo]'); g.wait_for_selector('[data-a=start]:not([disabled])'); time.sleep(.6)
        for _ in range(players,4): g.evaluate("(document.querySelector('[data-a=kick]')||{click(){}}).click()"); time.sleep(1)
        for _ in range(4,players): tap('[data-a=bot]'); time.sleep(.5)
        tap('[data-a=start]'); g.wait_for_selector('#dock'); time.sleep(1.6); g.evaluate('__cl.link.close()'); g.wait_for_function('!__cl.busy',timeout=30000)
        g.evaluate(SET,[0,False,True]); time.sleep(.9); base=g.evaluate(LOOK,H)['board']
        for n,offer in ((1,False),(3,False),(5,False),(5,True),(7,True)):
            g.evaluate(SET,[n,offer,True]); time.sleep(4.4 if n in (1,5) and not offer else 3.9); s=g.evaluate(LOOK,H); size=lambda r:r[2]-r[0]
            ok(s['n']==n+offer and s['line'] and not s['off'] and not s['onBoard'] and not s['on'] and not s['cut'] and size(s['board'])>=size(base)*(.88 if h<600 and w<h else .97),f"{w}x{h}, {players} players, {n} news{' and an offer' if offer else ''}: strip {s['all']} board {s['board']} (was {base}) {[k for k in ('off','onBoard','on','cut') if s[k]] or ''}")
        if w in (390,844): g.screenshot(path=f'/tmp/strip_{w}.png')
        if w==390:
            print('     ',s['names']); 
            for k,t in ((0,'one'),(2,'three'),(6,'seven')): g.evaluate("k=>document.querySelectorAll('#nw [data-a=paper]')[k].click()",k); time.sleep(.5); ok(t in g.inner_text('.paper'),f'mark {k+1} opens its own front page'); g.evaluate('__cl.shut()')
            tap('#nw [data-a=mine]'); time.sleep(.4); ok('answered yet' in g.inner_text('.sheet'),'and the offer opens the offer'); g.evaluate('__cl.shut()')
            g.touchscreen.tap(*g.evaluate("(()=>{const r=document.querySelectorAll('#nw [data-a=paper]')[1].getBoundingClientRect();return [r.left+r.width/2,r.bottom+5]})()")); time.sleep(.5); ok('two' in g.inner_text('.paper') if g.query_selector('.paper') else False,'a thumb just below a mark still gets it'); g.evaluate('__cl.shut()')
            g.evaluate(SET,[0,False,True]); time.sleep(1.4); s=g.evaluate(LOOK,H); ok(s['n']==0 and s['board']==base,f"no news: no strip, and the board is back where it was {s['board']}")
            g.evaluate(SET,[5,True,False]); time.sleep(4); s=g.evaluate(LOOK,H); ok(not s['onBoard'] and not s['off'],f"the usual view as well: strip {s['all']} board {s['board']}")
        c.close()
    ok(not E,f'no errors {E[:3]}'); b.close()
print('all good' if not bad else f'{bad} BAD'); sys.exit(1 if bad else 0)
