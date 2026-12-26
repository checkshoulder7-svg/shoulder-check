# can a trade happen by accident? An offer arrives just before a thumb comes down on something else, thumbs that tap twice, terms that change under the finger. In none of these has anybody decided anything, so nothing may be accepted, sent or turned down
import sys, time
from playwright.sync_api import sync_playwright
bad=0; W,H=(int(a) for a in (sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); PORT=sys.argv[2] if len(sys.argv)>2 else '8123'
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t)
SPY="(()=>{window.__out=[];const l=__cl.link,s=l.send;l.send=o=>{if(o&&o.a&&['yes','no','offer'].includes(o.a.t))__out.push(o.a.t);return s.call(l,o)}})()"
SET="""w=>{const R=__cl.link.room,S=R.S,me=__cl.you,b=S.players.find(p=>p.bot),m=S.players.find(p=>p.id===me);__cl.shut();S.trades=[];S.claims=[];S.dues=[];S.auction=null;S.desk=null;S.news=[];S.dbl=0;S.free=0;for(const p of S.players){p.cash=20000;p.held=0}
S.lots={4:{o:me,l:0,m:false},6:{o:b.id,l:0,m:false}};S.turn=S.players.indexOf(w==='Collect'?b:m);S.step=w==='Roll'?'roll':w==='Buy'?'buy':'manage';m.pos=w==='Buy'?12:20;b.pos=w==='Collect'?4:20;if(w==='Collect')S.claims=[{id:S.tid++,who:b.id,to:me,i:4,n:400,wait:9e9,due:Date.now()+9e9,miss:false}],S.free=Date.now()+9e5;if(w==='Bid')S.auction={i:12,bid:200,by:b.id,no:S.players.filter(p=>p.bot).map(p=>p.id),ends:Date.now()+60000};S.ev=[];S.evMs=0;S.seq++;S.actAt=Date.now();__out.length=0;R.all(Date.now())}"""
OFFER="""c=>{const R=__cl.link.room,S=R.S,b=S.players.find(p=>p.bot);__cl.G.act(S,b.id,{t:'offer',to:__cl.you,give:{cash:0,lots:[6],pass:0},get:{cash:c||1000,lots:[4],pass:0}},Date.now());R.all(Date.now())}"""
AT="q=>{const e=document.querySelector(q);if(!e||e.disabled||!e.offsetHeight)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}"
HAVE="()=>{const S=__cl.link.room.S;return {seq:S.seq,step:S.step,claims:S.claims.length,bid:S.auction&&S.auction.by,own:!!S.lots[12],turn:S.players[S.turn].id===__cl.you,out:[...__out],mine:S.lots[4].o===__cl.you,traded:S.lots[6].o===__cl.you||S.lots[4].o!==__cl.you,open:S.trades.length}}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); c.add_init_script('window.CL_STILL=1'); g=c.new_page(); E=[]; g.on('pageerror',lambda x:E.append(str(x)[:200])); g.goto(f'http://localhost:{PORT}/'); g.wait_for_function('window.__cl&&__cl.world',timeout=60000); g.wait_for_timeout(400); g.fill('#nm','Bob'); g.evaluate('document.activeElement.blur()')
    tap=lambda q: g.evaluate("q=>document.querySelector(q).click()",q); tap('[data-a=solo]'); g.wait_for_selector('[data-a=start]:not([disabled])'); time.sleep(.5); tap('[data-a=start]'); g.wait_for_selector('#dock'); time.sleep(1.2); g.evaluate(SPY)
    SEL={'Roll':'.acts .main','Collect':'.acts .main','Buy':'#card [data-a=buy]','Bid':'#card [data-a=bid]','End':'.acts .main'}
    def ready(w):
        g.evaluate(SET,w); t=time.time()
        while time.time()-t<6:
            r=g.evaluate(AT,SEL[w])
            if r and not g.evaluate('__cl.busy') and not g.evaluate('!!__cl.sheet'): time.sleep(.25); return g.evaluate(AT,SEL[w])
            time.sleep(.05)
        return None
    for w,fx in (('Roll',(.5,)),('Collect',(.5,)),('End',(.5,)),('Buy',(.25,.75)),('Bid',(.5,))):
        hits={}; n=0; meant=0
        for f in fx:
            for late in (.02,.12,.25,.4,.6,.9):
                r=ready(w)
                if not r: print('     no',w,g.evaluate("(document.querySelector('.acts')||{}).innerText+' / '+(document.querySelector('#card')||{}).innerText")); continue
                x,y=r[0]+r[2]*f,r[1]+r[3]*.55; g.evaluate(OFFER,0); time.sleep(late); g.touchscreen.tap(x,y); time.sleep(.27); g.touchscreen.tap(x,y); time.sleep(2.3); s=g.evaluate(HAVE); n+=1; meant+={'Roll':s['step']!='roll' or not s['turn'],'Collect':s['claims']==0,'End':not s['turn'],'Buy':s['own'],'Bid':s['own'] or s['bid'] not in ('b1',None)}[w]
                for k in s['out']+(['TRADE DONE'] if s['traded'] else []): hits[k]=hits.get(k,0)+1
        ok(n>0 and not hits,f"{W}x{H}: an offer arrives as you tap {w} twice, {n} times: {hits or 'nothing happened that nobody chose'}"); ok(meant==n,f'     and the tap did what it was meant to, {meant} of {n} times')
    # the offer itself, with real touches
    cdp=c.new_cdp_session(g); down=lambda x,y: cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]}); up=lambda: cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); mid=lambda q: (lambda r:(r[0]+r[2]/2,r[1]+r[3]/2) if r else None)(g.evaluate(AT,q)); say=lambda: g.inner_text('#toast').strip()
    def offered(show=True):
        ready('End'); g.evaluate(OFFER,0); t=time.time()
        while time.time()-t<4 and not g.evaluate(AT,'#park .pkd'): time.sleep(.05)
        time.sleep(.5)
        if show: g.touchscreen.tap(*mid('#park .pkd .n')); time.sleep(.7)
    offered(False); ok(not g.evaluate('!!__cl.sheet') and 'offers a trade' in g.inner_text('#park') and 'La Paz' in g.inner_text('#park'),'it waits in a bar: '+g.inner_text('#park').replace('\n',' ')); g.screenshot(path=f'/tmp/slip_bar_{W}.png'); r=[g.evaluate(AT,q) for q in ('#park .pkd','.acts .main')]; ok(r[0][1]+r[0][3]<=r[1][1] or r[0][0]+r[0][2]<=r[1][0],f'which covers no buttons {r}')
    g.touchscreen.tap(*mid('#park .pkd .n')); time.sleep(.06); g.touchscreen.tap(*mid('#park .pkd .n') or (W/2,H/2)); time.sleep(.5); ok(g.evaluate("__cl.sheet&&__cl.sheet.k")=='offer','a tap on the bar opens it, a double tap as well'); g.screenshot(path=f'/tmp/slip_open_{W}.png')
    YES='.sheet [data-a=yes]'; label=lambda: g.inner_text(YES).strip() if g.evaluate(AT,YES) else None; trade=lambda q,w=.9: (time.sleep(w),(lambda s: s['out']==(['yes'] if q else []) and s['traded']==q)(g.evaluate(HAVE)))[1]
    t0=label(); g.touchscreen.tap(*mid(YES)); time.sleep(.3); t=label(); g.screenshot(path=f'/tmp/slip_sure_{W}.png'); ok(trade(False,1.6) and t0=='Trade' and t=='Sure? Tap again' and label()==t,f'one tap is not a yes, "{t0}" becomes "{t}" and stays that way'); g.touchscreen.tap(*mid(YES)); ok(trade(True),'a second one is')
    offered(); x,y=mid(YES); g.touchscreen.tap(x,y); time.sleep(.12); g.touchscreen.tap(x,y); ok(trade(False) and label()=='Sure? Tap again','a double tap is not a yes')
    offered(); [(g.touchscreen.tap(x,y),time.sleep(.11)) for _ in range(10)]; ok(trade(False),'nor is a thumb that keeps drumming'); g.touchscreen.tap(x,y); ok(trade(True),'one calm tap after that is')
    offered(); x,y=mid(YES); down(x,y); time.sleep(.75); up(); time.sleep(.4); ok(trade(False,.1) and label()=='Sure? Tap again','held down as in the version before, it counts as the first tap'); down(x,y); time.sleep(.75); up(); ok(trade(True),'and held down again as the second')
    offered(); x,y=mid(YES); down(x,y); time.sleep(.75); cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y-160}]}); up(); time.sleep(.4); ok(trade(False,.1) and label()=='Trade','a finger that slides off it has said nothing'); g.touchscreen.tap(x,y); time.sleep(.5); g.evaluate('__cl.shut()'); time.sleep(.5); g.touchscreen.tap(*mid('#park .pkd .n')); time.sleep(.7); ok(label()=='Trade','closed and opened again it starts from the beginning')
    g.evaluate("__cl.shut()"); time.sleep(.4)
    offered(); x,y=mid('.sheet [data-a=counter]'); g.touchscreen.tap(x,y); time.sleep(.2); g.touchscreen.tap(x,y); time.sleep(.5); s=g.evaluate(HAVE); ok(not s['out'] and s['open']==1 and g.evaluate("__cl.sheet.k")=='trade','"Make a different offer", tapped twice: nothing sent, theirs is still open'); q=g.evaluate("(()=>{const b=document.querySelector('.sheet [data-a=t-send]');return [b.innerText,b.disabled]})()"); ok(q==['Change something first',True],f'their own terms can\u2019t be sent back to them {q}'); g.screenshot(path=f'/tmp/slip_count_{W}.png')
    g.evaluate("__cl.shut()"); time.sleep(.4); ok('offers a trade' in g.inner_text('#park'),'changed your mind: their offer is still in the bar'); offered(); g.touchscreen.tap(*mid('.sheet [data-a=counter]')); time.sleep(.6); g.touchscreen.tap(*g.evaluate("(()=>{const r=document.querySelector('.sheet [data-a=t-cash][data-k=get][data-n=\"1000\"]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")); time.sleep(.5); q=g.inner_text('.sheet [data-a=t-send]'); g.evaluate("()=>{const G=__cl.G,R=__cl.link.room;R.tick=()=>{}}"); x,y=mid('.sheet [data-a=t-send]'); g.touchscreen.tap(x,y); time.sleep(.22); g.touchscreen.tap(x,y); time.sleep(.6); s=g.evaluate("(()=>{const S=__cl.link.room.S;return {out:__out.slice(),n:S.trades.length,mine:S.trades[0]&&S.trades[0].from===__cl.you,re:S.trades[0]&&S.trades[0].re,turn:S.players[S.turn].id===__cl.you}})()"); ok(q=='Send the offer' and s['out']==['offer'] and s['n']==1 and s['mine'] and s['re'] and s['turn'],f'a different one replaces theirs, and tapping Send twice doesn\u2019t end your turn as well {s}')
    offered(); x,y=mid(YES); g.touchscreen.tap(x,y); time.sleep(.45); down(x,y); time.sleep(.16); g.evaluate(OFFER,9000); time.sleep(.5); up(); time.sleep(.5); s=g.evaluate(HAVE); ok(not s['out'] and not s['traded'] and 'changed the offer' in say(),f'terms that change under the finger are not accepted: "{say()}"'); ok(g.evaluate("!__cl.sheet") and '$9M' in g.inner_text('#park'),'the new terms wait in the bar')
    # the buy card, and End turn, turning up under a thumb that is still tapping Roll
    for w,why in (('Buy','sends the city to auction'),('End','ends the turn')):
        n=0
        for late in (.02,.1,.2):
            ready('Roll'); q='#card [data-a=skip]' if w=='Buy' else '.acts .main'; ready(w); r=g.evaluate(AT,q); ready('Roll'); g.evaluate(SET,w); t=time.time()
            while time.time()-t<4 and not (g.evaluate(AT,q) and g.evaluate("()=>{const b=document.querySelector('.acts .main');return b&&b.dataset.a==='end'}" if w=='End' else 'true')): pass
            time.sleep(late); g.touchscreen.tap(r[0]+r[2]/2,r[1]+r[3]/2); time.sleep(.7); s=g.evaluate("(()=>{const S=__cl.link.room.S;return S.step+(S.auction?' auction':'')+(S.players[S.turn].id===__cl.you?' mine':'')})()"); n+=s!=('buy mine' if w=='Buy' else 'manage mine')
        ok(n==0,f'a thumb still tapping Roll no longer {why} ({n} of 3)')
    ok(not E,f'no errors {E[:3]}'); b.close()
print('all good' if not bad else f'{bad} BAD'); sys.exit(1 if bad else 0)
