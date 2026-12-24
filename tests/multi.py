# Three phones in one online game: join by code, play, drop one, bring it back, leave, take a seat from another phone.
import sys,time
from playwright.sync_api import sync_playwright
U='http://localhost:8123/?server=http://localhost:8787'
def tapmain(g):
    for a in ['no','settle','buy','roll','end','nobid','lots']:
        if a=='lots':
            if not g.query_selector('[data-a=fold]'): return
            g.click('[data-a=lots]'); 
            for _ in range(12):
                e=g.query_selector('.sheet [data-a=mort]:not([disabled]),.sheet [data-a=sell]:not([disabled])')
                if not e or g.query_selector('.sheet [data-a=settle]'): break
                e.click(); g.wait_for_timeout(250)
            if not g.query_selector('.sheet [data-a=settle]'):
                g.click('.sheet [data-a=shut]'); g.click('[data-a=fold]'); g.click('[data-a=fold-now]')
            return
        e=g.query_selector(f'[data-a={a}]:not([disabled])')
        if e:
            try: e.click(timeout=400)
            except Exception: pass
            return
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    errs=[]
    def phone(n):
        c=b.new_context(viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda e:errs.append(n+': '+str(e))); g.goto(U); g.fill('#nm',n); return g
    a,c,d=phone('Ana'),phone('Bo'),phone('Cy')
    a.click('[data-a=new]'); a.wait_for_selector('.code'); code=a.inner_text('.code'); print('code',code)
    for g in (c,d):
        g.click('[data-a=join]'); g.fill('#cd',code); g.click('[data-a=join-go]'); g.wait_for_selector('.pl >> nth=1')
    a.wait_for_selector('.pl >> nth=2'); a.screenshot(path='/tmp/m1.png')
    # colour + options reach everyone
    d.click('[data-a=color][data-c="5"]'); a.click('[data-a=opt][data-k=rounds][data-v="0"]'); d.wait_for_timeout(300)
    assert d.evaluate("__cl.S.opts.rounds")==0 and a.evaluate("__cl.S.players[2].c")==5
    a.click('[data-a=start]'); [g.wait_for_selector('#board') for g in (a,c,d)]
    def play(gs,secs):
        t=time.time()
        while time.time()-t<secs:
            for g in gs: tapmain(g)
            a.wait_for_timeout(120)
    play((a,c,d),45)
    st=lambda g:g.evaluate("({seq:__cl.S.seq,r:__cl.S.round,cash:__cl.S.players.map(p=>p.cash),phase:__cl.S.phase,away:__cl.S.players.map(p=>!!p.away),bot:__cl.S.players.map(p=>p.bot)})")
    a.wait_for_timeout(2500); print(st(a)); s=[st(g) for g in (a,c,d)]; assert s[0]==s[1]==s[2]
    # the picture agrees with the state
    for g in (a,c,d):
        
        for _ in range(16):
            g.wait_for_timeout(500); same=g.evaluate("!__cl.busy && JSON.stringify(__cl.D.players)==JSON.stringify(__cl.S.players)")
            if same: break
        if not same: print('DRIFT',errs,g.evaluate("({b:__cl.busy,d:__cl.D.seq,s:__cl.S.seq,ev:__cl.S.ev,D:__cl.D.players,S:__cl.S.players,sc:__cl.screen,v:document.visibilityState})")); sys.exit(1)
    a.screenshot(path='/tmp/m2.png')
    # a trade offer
    a.click('.acts [data-a=trade]'); a.click('[data-a=t-who] >> nth=0'); 
    a.click('[data-a=t-cash][data-k=give][data-n="100"]:not([disabled])'); lots=a.query_selector_all('[data-a=t-lot][data-k=get]:not([disabled])')
    if lots: lots[0].click()
    a.screenshot(path='/tmp/m3.png'); a.click('[data-a=t-send]'); a.wait_for_timeout(900)
    who=[g for g in (c,d) if g.query_selector('[data-a=yes]')]; print('offer reached',len(who)); 
    if who: who[0].screenshot(path='/tmp/m4.png'); who[0].click('[data-a=yes]'); a.wait_for_timeout(1500); assert len(a.evaluate("__cl.S.trades"))==0
    # Cy's phone goes away; the house takes over after a wait; Cy comes back in the same seat
    id=d.evaluate('__cl.you'); d.close(); a.wait_for_timeout(700); print('away',st(a)['away'])
    sq=st(a)['seq']; play((a,c),45); print('went on without Cy', st(a)['seq']-sq)
    d=None
    e=phone('Cy2'); e.click('[data-a=join]'); e.fill('#cd',code); e.click('[data-a=join-go]'); e.wait_for_selector('[data-a=seats]'); e.click('[data-a=seats]'); e.screenshot(path='/tmp/m5.png'); e.click(f'[data-a=sit][data-id={id}]'); e.wait_for_timeout(700); print('sat',e.evaluate('__cl.you')==id, st(a)['away'])
    # reload = same seat
    c.reload(); c.wait_for_selector('[data-a=re-online]'); c.click('[data-a=re-online]'); c.wait_for_selector('#board'); print('back', c.evaluate('__cl.you'))
    # wrong code
    w=phone('Nob'); w.click('[data-a=join]'); w.fill('#cd','ZZZZ'); w.click('[data-a=join-go]'); w.wait_for_timeout(900); print('wrong code:',w.inner_text('#toast'))
    # leave
    c.click('[data-a=menu]'); c.click('[data-a=leave]'); c.click('[data-a=leave-now]'); a.wait_for_timeout(600); print('left',st(a)['bot'])
    print('errors',errs); b.close()
