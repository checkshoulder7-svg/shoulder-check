# two phones and their trades: a second game in the same session, closing an offer and getting back to it, a tap at a bad moment, an auction in between, your own open offer: trades.py [WxH]
import sys,time; from playwright.sync_api import sync_playwright
W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '390x844').split('x')); bad=0
def ok(c,t):
    global bad; bad+=not c; print(('ok   ' if c else 'BAD  ')+t,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--ignore-gpu-blocklist']); E=[]
    def phone(n):
        c=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True); g=c.new_page(); g.on('pageerror',lambda x:E.append(n+' '+str(x)[:300])); g.goto('http://localhost:8123/?server=http://localhost:8787'); g.wait_for_function('window.__cl',timeout=60000); g.wait_for_timeout(300); g.fill('#nm',n); g.evaluate('document.activeElement.blur()'); g.evaluate("window.T=[];new MutationObserver(()=>{const t=document.querySelector('#toast');if(t&&t.innerText&&T[T.length-1]!==t.innerText)T.push(t.innerText)}).observe(document.body,{childList:true,subtree:true,characterData:true})"); return g
    tap=lambda g,q: g.evaluate("q=>document.querySelector(q).click()",q); has=lambda g,q: g.evaluate("q=>!!document.querySelector(q)",q); shot=lambda g,n: g.screenshot(path=f'/tmp/td_{n}_{W}.png'); send=lambda g,a: g.evaluate("a=>__cl.link.send({t:'a',a})",a); me=lambda g: g.evaluate('__cl.you')
    def until(g,js,s=25):
        e=time.time()+s
        while time.time()<e:
            if g.evaluate(js): return True
            time.sleep(.1)
        return False
    a,z=phone('Ann'),phone('Bob')
    def game():
        tap(a,'[data-a=new]'); a.wait_for_selector('.codebox .big',timeout=30000); code=a.inner_text('.codebox .big').strip(); tap(z,'[data-a=join]'); z.fill('#cd',code); tap(z,'[data-a=join-go]'); z.wait_for_selector('.codebox .big',timeout=30000); time.sleep(.6); tap(a,'[data-a=start]'); [g.wait_for_selector('#dock',timeout=30000) for g in (a,z)]; time.sleep(1.2); return code
    offer=lambda f,t,cash=100: send(f,{'t':'offer','to':me(t),'give':{'cash':cash,'lots':[],'pass':0},'get':{'cash':0,'lots':[],'pass':0}}); cash=lambda g: g.evaluate("__cl.G.P(__cl.S,__cl.you).cash"); idle=lambda: [until(g,"!__cl.busy&&__cl.D.seq===__cl.S.seq") for g in (a,z)]
    game()
    for k in range(5): offer(a,z); ok(until(z,"!!document.querySelector('.sheet [data-a=yes]')"),f'game 1, offer {k+1} opens') if k in (0,4) else until(z,"!!document.querySelector('.sheet [data-a=yes]')"); tap(z,'.sheet [data-a=yes]' if k%2 else '.sheet [data-a=no]'); until(z,"!document.querySelector('.sheet')&&!__cl.S.trades.length"); idle()
    ids=z.evaluate("__cl.S.log.length"); 
    for g in (z,a): g.evaluate("__cl.A['leave-now']()"); g.wait_for_selector('[data-a=new]',timeout=20000)
    game(); offer(a,z); ok(until(z,"!!document.querySelector('.sheet [data-a=yes]')"),'a second game in the same session: the first offer opens too')
    # closing it is not losing it
    tap(z,'.sheet [data-a=shut]'); time.sleep(.5); ok(not has(z,'.sheet') and has(z,'.pkd.ask'),'closing an offer leaves it at the bottom'); shot(z,'bar'); r=z.evaluate("(()=>{const r=document.querySelector('.pkd.ask').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); z.touchscreen.tap(*r); ok(until(z,"!!document.querySelector('.sheet [data-a=yes]')",5),'and a tap brings it back')
    # their own open offer, on the other phone
    idle(); ok(has(a,'#nw [data-a=mine]'),'Ann sees that hers is still open: '+a.inner_text('#nw').replace('\n',' ')); shot(a,'pill'); tap(a,'#nw [data-a=mine]'); time.sleep(.4); shot(a,'mine'); ok('answered yet' in a.inner_text('.sheet'),'and can look at it'); tap(a,'[data-a=take-back]'); ok(until(z,"!document.querySelector('.sheet')&&!document.querySelector('.pkd')",10) and any('took the offer back' in x for x in z.evaluate('T')),'and take it back, which Bob hears')
    # a tap right after another one
    idle(); offer(a,z,200); until(z,"!!document.querySelector('.sheet [data-a=yes]')"); c0=cash(z); z.evaluate("()=>{__cl.A.collect({dataset:{id:999}});document.querySelector('.sheet [data-a=yes]').click()}"); ok(until(z,f"__cl.G.P(__cl.S,__cl.you).cash==={c0}+200",8),'Take it, a moment after another tap: it goes through')
    # no connection for a second: the offer stays on the screen
    idle(); offer(a,z,300); until(z,"!!document.querySelector('.sheet [data-a=yes]')"); c0=cash(z); z.evaluate("()=>{const s=__cl.link.send;__cl.link.send=()=>false;document.querySelector('.sheet [data-a=yes]').click();__cl.link.send=s}"); time.sleep(.5); ok(has(z,'.sheet [data-a=yes]:not([disabled])') and any('Not connected' in x for x in z.evaluate('T')),'a tap without a connection keeps the offer open'); tap(z,'.sheet [data-a=yes]'); ok(until(z,f"__cl.G.P(__cl.S,__cl.you).cash==={c0}+300",8) and until(z,"!document.querySelector('.sheet')",5),'and the next tap works')
    # an auction starts while it's being read
    idle(); offer(a,z,400); until(z,"!!document.querySelector('.sheet [data-a=yes]')"); w=None
    for _ in range(60):
        s=a.evaluate("(()=>{const S=__cl.S,c=__cl.G.waiting(S);return [c,S.step,!!S.auction]})()")
        if s[2]: break
        g=a if s[0]==me(a) else z; send(g,{'t':'skip'} if s[1]=='buy' else {'t':'roll'} if s[1]=='roll' else {'t':'end'}); g.evaluate("()=>{const S=__cl.S;for(const c of S.claims)if(c.to===__cl.you)__cl.link.send({t:'a',a:{t:'collect',id:c.id}})}"); time.sleep(.5)
    ok(until(z,"!!__cl.S.auction",5) and z.evaluate("__cl.S.trades.length")==1,'an auction starts, the offer stays'); c0=cash(z); ok(until(z,"!!document.querySelector('.sheet [data-a=yes]:not([disabled])')",12),'on the screen too'); shot(z,'auction'); tap(z,'.sheet [data-a=yes]'); ok(until(z,f"__cl.G.P(__cl.S,__cl.you).cash==={c0}+400",8),'and can be taken right then')
    # putting one together while another arrives
    send(z,{'t':'nobid'}); send(a,{'t':'nobid'}); until(a,"!__cl.S.auction",30); idle(); z.evaluate("id=>__cl.A['trade-with']({dataset:{id}})",me(a)); time.sleep(.4); z.evaluate("document.querySelector('.duo .side2:nth-child(2) [data-a=t-cash][data-n=\"100\"]').click()"); offer(a,z,500); until(z,"T.some(x=>x.includes('offers you a trade'))"); ok(z.evaluate("__cl.sheet.k")=='trade','an offer that arrives while you\u2019re putting one together doesn\u2019t push it away'); c1=cash(a); tap(z,'[data-a=t-send]'); ok(until(z,"__cl.sheet&&__cl.sheet.k==='offer'",10),'it opens as soon as yours is sent'); ok(until(a,"!!document.querySelector('.sheet [data-a=yes]')",15),'and yours has arrived'); tap(a,'.sheet [data-a=yes]'); tap(z,'.sheet [data-a=yes]'); ok(until(a,f"!__cl.S.trades.length&&__cl.G.P(__cl.S,__cl.you).cash==={c1}+100-500",10),'both go through'); ok(not E,f'no errors {E[:3]}'); b.close()
print('all good' if not bad else f'{bad} BAD')
