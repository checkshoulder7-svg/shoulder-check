# four phones: a trade with free stays, somebody goes broke and runs the news, and the recap at the end with wins counted: out.py [WxH]
import sys,time,json; from playwright.sync_api import sync_playwright
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
    def phone(n):
        c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda x:E.append(n+' '+str(x)[:200])); g.goto('http://localhost:8123/?server=http://localhost:8787'); g.wait_for_function('window.__cl',timeout=60000); g.wait_for_timeout(300); g.fill('#nm',n); g.evaluate('document.activeElement.blur()')
        g.evaluate("window.N=[];new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(n=>n.classList&&n.classList.contains('paper')&&N.push(n.innerText.replace(/\\n+/g,' | '))))).observe(document.body,{childList:true,subtree:true})"); return g
    tap=lambda g,q: g.evaluate("q=>document.querySelector(q).click()",q); has=lambda g,q: g.evaluate("q=>!!document.querySelector(q)",q); shot=lambda g,n: g.screenshot(path=f'/tmp/out_{n}_{W}.png'); send=lambda g,a: g.evaluate("a=>__cl.link.send({t:'a',a})",a)
    who=lambda g: g.evaluate("(()=>{const w=__cl.G.waiting(__cl.S);return w&&__cl.G.P(__cl.S,w).name})()")
    a=phone('Ann'); tap(a,'[data-a=new]'); a.wait_for_selector('.codebox .big'); code=a.inner_text('.codebox .big').strip(); G=[a]
    for n in ('Bob','Cy'): g=phone(n); tap(g,'[data-a=join]'); g.fill('#cd',code); tap(g,'[data-a=join-go]'); g.wait_for_selector('.codebox .big',timeout=20000); G.append(g)
    z,c=G[1:]; time.sleep(.5); tap(a,'[data-a=start]'); [g.wait_for_selector('#dock') for g in G]; time.sleep(1); by={'Ann':a,'Bob':z,'Cy':c}
    def step(limit=60,buy=True,stop=lambda:False,calm=False): # everybody present plays, quickly
        e=time.time()+limit
        while time.time()<e and not stop():
            if calm and any(g.evaluate('__cl.busy') for g in G): time.sleep(.1); continue
            for g in G:
                try: g.evaluate("buy=>{const S=__cl.S,G=__cl.G,me=__cl.you,s=a=>__cl.link.send({t:'a',a});if(!S||S.phase!=='play'||G.P(S,me).out)return;for(const c of S.claims)if(c.to===me)return s({t:'collect',id:c.id});if(S.auction)return S.auction.no.includes(me)||S.auction.by===me||s({t:'nobid'});if(G.waiting(S)!==me)return;const m=G.houseMove(S,me,true);if(m&&m.t==='buy'&&!buy)return s({t:'skip'});m&&s(m)}",buy)
                except Exception: pass
            time.sleep(.15)
    lots=lambda g: g.evaluate("__cl.G.lotsOf(__cl.S,__cl.you).filter(i=>__cl.G.BOARD[i].k==='lot'&&__cl.G.canTrade(__cl.S,__cl.you,i))"); step(150,True,lambda: a.evaluate("__cl.S.round>=3&&!__cl.S.auction") and lots(z)); st=a.evaluate("__cl.S"); ok(st['round']>=3 and len(lots(z))>0,f"round {st['round']} reached")
    # a trade with free stays, put together by hand on one phone and taken on the other
    [g.wait_for_function('!__cl.busy&&__cl.D.seq===__cl.S.seq',timeout=60000) for g in G]; mine,theirs=lots(a),lots(z); g0=a.evaluate("i=>__cl.G.BOARD[i].g",theirs[0]); zid=z.evaluate('__cl.you'); a.evaluate("id=>__cl.A['trade-with']({dataset:{id}})",zid); time.sleep(.5); a.evaluate("document.querySelector('.duo .side2:nth-child(2) [data-a=t-cash][data-n=\"100\"]').click()"); tap(a,'[data-a=t-stays][data-k=get]'); time.sleep(.2); q=f'[data-a=t-stay][data-k=get][data-g="{g0}"]'; tap(a,q); time.sleep(.1); tap(a,q); time.sleep(.2); shot(a,'ask'); tap(a,'[data-a=t-send]')
    z.wait_for_selector('.pkd.ask',timeout=20000); tap(z,'.pkd.ask'); time.sleep(.5); t=z.inner_text('.sheet'); shot(z,'offer'); ok('2 free stays' in t,'the other phone sees the free stays in the offer'); tap(z,'[data-a=yes]'); time.sleep(1.5); s=c.evaluate("__cl.S.stays"); ok(len(s)==1 and s[0]['n']==2 and s[0]['g']==g0,f'and after yes everybody knows: {json.dumps(s)}')
    a.evaluate("()=>__cl.A.player({dataset:{id:__cl.you}})"); time.sleep(.4); ok('2 free stays in' in a.inner_text('.sheet'),'it is on Ann\u2019s card'); a.evaluate('__cl.shut()')
    # somebody goes broke
    def fold(g):
        for _ in range(80):
            if g.evaluate("__cl.S.phase!=='play'||__cl.G.P(__cl.S,__cl.you).out"): return
            send(g,{'t':'fold'}); time.sleep(.4)
    fold(c); idle=lambda: [g.wait_for_function('!__cl.busy&&__cl.D.seq===__cl.S.seq',timeout=60000) for g in G]; idle()
    if not has(c,'.clip'): print('     no two stories fit this early, so it says:',c.inner_text('#msg').replace('\n',' ')); step(150,False,lambda: has(c,'.clip'),True)
    c.wait_for_selector('.clip',timeout=40000); time.sleep(1); ok(c.evaluate("document.querySelectorAll('.clip').length")==2,'Cy is out, and two headlines land on the desk'); shot(c,'desk'); ok(not has(a,'.clip') and a.evaluate("__cl.S.desk&&!__cl.S.desk.a"),'nobody else can see them'); ok(c.evaluate("[...document.querySelectorAll('.clip')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&[...e.querySelectorAll('span')].every(s=>s.scrollHeight<=s.clientHeight+2)})"),'all of it fits')
    x=c.evaluate("document.querySelectorAll('.clip span')[1].innerText"); c.evaluate("document.querySelectorAll('.clip')[1].click()"); time.sleep(.5); ok(has(c,'.clip.on[data-n="1"]') and has(c,'.clip.off[data-n="0"]'),'picked: '+x); shot(c,'picked'); r=a.evaluate('__cl.S.round'); n0=len(a.evaluate('N')); step(110,False,lambda: any(x[:24] in y for y in a.evaluate('N')[n0:]),True); time.sleep(1); L=[y for y in a.evaluate('N')[n0:] if x[:24] in y]; ok(bool(L) and 'Picked by Cy' in L[-1],f'printed for the others when round {r+1} starts: {L[-1:] or a.evaluate("N")}'); L=[y for y in c.evaluate('N') if x[:24] in y]; ok(bool(L) and 'Your headline' in L[-1],'with their own name on it')
    # to the end
    fold(z)
    [g.wait_for_selector('.end [data-a=recap]',timeout=60000) for g in G]; time.sleep(1); shot(a,'end'); ok('Ann wins' in c.inner_text('.end h1') and 'You win' in a.inner_text('.end h1'),'the game ends')
    for g,n in zip(G,('Ann','Bob','Cy')): tap(g,'[data-a=recap]'); g.wait_for_selector('.ch',timeout=20000); time.sleep(.4)
    shot(a,'recap'); t=[g.inner_text('.sheet') for g in G]; ok(all('At the end' in x for x in t) and a.evaluate("document.querySelectorAll('.ch .ln').length")==6,'everybody gets the recap: '+c.inner_text('.lede')); bx=a.evaluate("(()=>{const r=document.querySelector('.ch').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); a.touchscreen.tap(bx[0]+bx[2]*.4,bx[1]+bx[3]*.5); time.sleep(.3); ok('After round' in a.inner_text('.rd'),'a finger on the chart shows that round: '+a.inner_text('.rd')+' '+a.inner_text('.key').replace('\n',' '))
    ok([len(g.evaluate("JSON.parse(localStorage['cl.games']||'[]')")) for g in G]==[1,1,1],'the win is remembered on every phone, once'); [g.evaluate('__cl.shut()') for g in G]; tap(a,'[data-a=again]'); [g.wait_for_selector('.seats',timeout=20000) for g in G]; time.sleep(.6); t=[g.inner_text('.seats').replace('\n',' ') for g in G]; ok(all('1 win' in x for x in t),'and shown in the waiting room: '+t[1]); shot(c,'again')
    # a second one, quickly
    tap(a,'[data-a=start]'); [g.wait_for_selector('#dock') for g in G]; time.sleep(2)
    fold(a); fold(z)
    [g.wait_for_selector('.end .tly',timeout=60000) for g in G]; t=[g.inner_text('.tly').replace('\n',' ') for g in G]; ok(all(x.startswith('2 games together') and x.count('1')==2 for x in t),f'after the second game: {t}'); shot(z,'tally'); ok(not E,f'no errors {E[:3]}'); b.close()
print('all good' if not bad else f'{bad} BAD')
